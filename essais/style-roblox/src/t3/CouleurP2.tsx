// « Dans ce monde, à 13 ans, ta voix prend une couleur » — partie 2, en Three.js (24/11/2026).
// Voix : episodes/b03c-voix-couleur-p2. Reprend la distribution, les décors et les outils de CouleurP1.
// Ajouts : plateau télé et chambre d'hôpital (x = 700 et 800), écran de la machine, dessin sans couleur, cahier.
import React from "react";
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {DepthOfField, EffectComposer, N8AO, SMAA, Vignette} from "@react-three/postprocessing";
import * as THREE from "three";
import {Tenue, mat, usePret} from "./Perso";
import {Ciel, Lumieres, Place, Pouf, rbox} from "./Ville";
import {CANTINE, CHAMBRE, CLASSE, Cantine, Chambre, Classe, Lit, Piece, Plaque, affiche, carrelage, papierPeint} from "./Lieux";
import {toile} from "./Textures";
import {CLEMENCE, BOULANGER, HUGO, LUCAS} from "./FicheT3";
import {
	A, BLEU, BOULANGERIE, DAME, CA, CAFE, CANTINIERE, CH, CL, COLLEGE, Cam, Camera, C, DOCTEUR, FOULE, GRIS, JeuDePlateau, KIDS, L_COL, MAMIE,
	MENTEUR, PAPI, PRINCIPAL, PROF, P_HUGO_COL, Plateau, PoufDe, ROUGE, Tele, bla, bouche, dir, face, fr, glisse, marche, razActeurs, secousse, tete,
} from "./CouleurP1";
import props from "../../episodes/b03c-voix-couleur-p2/props.json";
import bouches from "../../episodes/b03c-voix-couleur-p2/bouche.json";

const SLUG = "b03c-voix-couleur-p2";
export const FIN_RECIT_C2 = 106.0;
export const DUREE_C2 = FIN_RECIT_C2 + 3.0;
const FIN_RECIT = FIN_RECIT_C2;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const k01 = (t: number, a: number, b: number) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
const doux = (x: number) => x * x * (3 - 2 * x);
const lerp = THREE.MathUtils.lerp;
const rad = THREE.MathUtils.degToRad;

const VIOLET = "#9b5cff", ROSE_PALE = "#ffd0de", MARRON = "#7a4a2a", BEIGE = "#e6d2a8", BLEU_CLAIR = "#bfe8ff";

// ---------------------------------------------------------------- distribution en plus
const T = (peau: string, haut: Tenue["haut"], bas: Tenue["bas"], chaussures: string, cheveux: string, coiffure: Tenue["coiffure"], plus: Partial<Tenue> = {}): Tenue =>
	({peau, haut, bas, chaussures, cheveux, coiffure, ...plus});
const PRESENTATEUR = T("#eab892", {type: "veste", couleur: "#24346e", couleur2: "#ffffff"}, {type: "pantalon", couleur: "#24346e"}, "#1a1a1a", "#2a1d18", "raie", {taille: 1.08});
const JUMELLE = T("#f2cdac", {type: "tee", couleur: "#ffd23a", motif: "etoile", couleur2: "#ff5d6c"}, {type: "jupe", couleur: "#ff8fb1"}, "#ffffff", "#b5652b", "queue", {joues: true, manches: "courtes", taille: 0.86});
const PALE: Tenue = {...CLEMENCE, peau: "#f7ebe4", joues: false};

// ---------------------------------------------------------------- jeu
const bouchesVoix = bouches as unknown as Record<string, string>;
const energie = (qui: "lucas" | "clemence", t: number) => {
	const s = bouchesVoix[qui];
	const i = Math.floor(t * 30);
	return i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0;
};
/** Point à `d` unités sur la gauche d'un personnage (sa gauche = +x local). */
const gauche = (pos: THREE.Vector3, lacet: number, d: number) => pos.clone().add(V(Math.cos(rad(lacet)), 0, -Math.sin(rad(lacet))).multiplyScalar(d));
/** Deux personnages côte à côte qui se tiennent la main : b est à la gauche de a. */
type Jeu = Partial<Parameters<typeof A>[2]>;
const paire = (t: number, pos: THREE.Vector3, lacet: number, ta: Tenue, tb: Tenue, pa: Jeu, pb: Jeu, ecart = 3.2, nom = "p") => (<>
	{A(t, ta, {nom: nom + "a", pos, lacet, ...pa, a: {brasG: [6, 14], ...(pa.a ?? {})}})}
	{A(t, tb, {nom: nom + "b", pos: gauche(pos, lacet, ecart), lacet, ...pb, a: {brasD: [6, 14], ...(pb.a ?? {})}})}
</>);
/** Lucas, et Clémence accrochée à sa main gauche. */
const LC = (t: number, pos: THREE.Vector3, lacet: number, pl: Jeu, pc: Jeu, tc: Tenue = CLEMENCE) => paire(t, pos, lacet, LUCAS, tc, {nom: "lucas", ...pl}, {nom: "clemence", ...pc}, 3.0, "lc");
/** Nuage de parole posé au-dessus de la tête, sur le côté (cote = +1 : sa gauche, -1 : sa droite) : ne cache jamais le visage. */
const PoufTete: React.FC<{pos: THREE.Vector3; lacet: number; t: number; t0: number; couleur: string; taille?: number; duree?: number; cote?: number}> = ({pos, lacet, t, t0, couleur, taille = 0.7, duree = 1.6, cote = -1}) =>
	<Pouf centre={gauche(tete(pos), lacet, 1.5 * cote).add(V(0, 0.9, 0))} k={(t - t0) / duree} couleur={couleur} taille={taille} dir={V(0, 1, 0)} />;
/** Billes de couleur qui coulent de a vers b (le bleu de Clémence qui part). */
const Filet: React.FC<{a: THREE.Vector3; b: THREE.Vector3; t: number; couleur: string; n?: number; force?: number}> = ({a, b, t, couleur, n = 9, force = 1}) => (
	<group>
		{Array.from({length: n}, (_, i) => {
			const k = (t * 0.9 + i / n) % 1;
			const p = a.clone().lerp(b, k).add(V(0, Math.sin(k * Math.PI) * 0.9, 0));
			return <mesh key={i} position={p.toArray()} scale={0.13 * force * (0.6 + 0.4 * Math.sin(k * Math.PI))}><sphereGeometry args={[1, 12, 10]} />
				<meshStandardMaterial color={couleur} emissive={couleur} emissiveIntensity={1.2} transparent opacity={0.9} /></mesh>;
		})}
	</group>
);

// ---------------------------------------------------------------- textures en plus
const ECRIT = "Outfit, Arial Black, sans-serif";
/** Écran de la machine : la réserve de bleu de Clémence (niveau 0 à 1). */
const ecran = (niveau: number, titre = "COULEUR CACHÉE") => {
	const n = Math.round(niveau * 40) / 40;
	return toile(`ecran-${n}-${titre}`, 640, 420, (g) => {
		g.fillStyle = "#0e1a24"; g.fillRect(0, 0, 640, 420);
		g.strokeStyle = "#2c4b5e"; g.lineWidth = 2;
		for (let y = 60; y < 420; y += 30) {g.beginPath(); g.moveTo(0, y); g.lineTo(640, y); g.stroke();}
		g.fillStyle = "#9fe8ff"; g.font = `900 46px ${ECRIT}`; g.textAlign = "center"; g.fillText(titre, 320, 62);
		g.fillStyle = "#1d3242"; g.beginPath(); g.roundRect(60, 150, 520, 110, 18); g.fill();
		g.fillStyle = BLEU_CLAIR; g.shadowColor = "#bfe8ff"; g.shadowBlur = 24;
		g.beginPath(); g.roundRect(66, 156, Math.max(8, 508 * n), 98, 14); g.fill(); g.shadowBlur = 0;
		g.fillStyle = "#ffffff"; g.font = `900 64px ${ECRIT}`; g.fillText(`BLEU : ${Math.round(n * 100)} %`, 320, 350);
		if (n < 0.1 && titre !== "LECTURE…") {g.fillStyle = "#ff4a4a"; g.font = `900 40px ${ECRIT}`; g.fillText("⚠ PRESQUE VIDE", 320, 120);}
	});
};
/** Le dessin de Clémence, sans couleur : deux personnages au crayon gris, des nuages vides. */
const dessinGris = () => toile("dessin-gris", 512, 640, (g) => {
	g.fillStyle = "#fbfaf6"; g.fillRect(0, 0, 512, 640);
	g.strokeStyle = "#8a8a90"; g.lineWidth = 6; g.lineCap = "round"; g.lineJoin = "round";
	const perso = (x: number, y: number, s: number) => {
		g.strokeRect(x - 34 * s, y - 150 * s, 68 * s, 64 * s);
		g.strokeRect(x - 40 * s, y - 84 * s, 80 * s, 90 * s);
		g.beginPath(); g.moveTo(x - 20 * s, y + 6 * s); g.lineTo(x - 22 * s, y + 80 * s); g.moveTo(x + 20 * s, y + 6 * s); g.lineTo(x + 22 * s, y + 80 * s); g.stroke();
	};
	perso(170, 470, 1.2); perso(350, 500, 0.9);
	g.beginPath(); g.moveTo(218, 420); g.quadraticCurveTo(260, 450, 314, 440); g.stroke();
	for (let i = 0; i < 3; i++) {const cx = 150 + i * 110, cy = 150 + (i % 2) * 50; g.beginPath(); g.arc(cx, cy, 34, 0, Math.PI * 2); g.arc(cx + 38, cy + 6, 28, 0, Math.PI * 2); g.stroke();}
	g.fillStyle = "#8a8a90"; g.font = "700 34px Georgia, serif"; g.textAlign = "center"; g.fillText("moi et Lucas", 256, 620);
});
/** Le cahier de liaison : un mot de la maîtresse, à l'encre rouge. */
const cahier = () => toile("cahier", 640, 480, (g) => {
	g.fillStyle = "#fffdf5"; g.fillRect(0, 0, 640, 480);
	g.strokeStyle = "#a8c8ee"; g.lineWidth = 2;
	for (let y = 70; y < 480; y += 44) {g.beginPath(); g.moveTo(0, y); g.lineTo(640, y); g.stroke();}
	g.strokeStyle = "#ff9aa8"; g.beginPath(); g.moveTo(80, 0); g.lineTo(80, 480); g.stroke();
	g.fillStyle = "#1c1b22"; g.font = "italic 700 34px Georgia, serif"; g.textAlign = "left"; g.fillText("Mot aux parents :", 100, 108);
	g.fillStyle = "#d8283c"; g.font = "italic 700 58px Georgia, serif"; g.fillText("Clémence est", 100, 230); g.fillText("toute pâle.", 100, 318);
	g.strokeStyle = "#d8283c"; g.lineWidth = 5; g.beginPath(); g.moveTo(100, 340); g.quadraticCurveTo(300, 360, 420, 336); g.stroke();
});

// ---------------------------------------------------------------- deux décors en plus
const PLATEAU: [number, number, number] = [700, 0, 0];
const HOPITAL: [number, number, number] = [800, 0, 0];
const PT = (x: number, z: number, y = 0) => V(PLATEAU[0] + x, y, z);
const HO = (x: number, z: number, y = 0) => V(HOPITAL[0] + x, y, z);
const PlateauTele: React.FC = () => (
	<Piece origine={PLATEAU} l={24} p={16} mur={papierPeint("#1d2a5c", "#24346e")} murCle="pp-plateau" sol={carrelage("#2a2f45", "#343a5a")} solCle="sol-plateau">
		<mesh geometry={rbox(9, 0.9, 2.4, 0.06)} material={mat("#3a4270", 0.5)} position={[0, 0.45, -2.15]} castShadow receiveShadow />
		<mesh geometry={rbox(8, 0.3, 2.2, 0.08)} material={mat("#e8ecf4", 0.35)} position={[0, 4.3, 0]} castShadow receiveShadow />
		<mesh geometry={rbox(8.4, 0.2, 2.6, 0.06)} material={mat("#7b3fe8", 0.3, 0.3)} position={[0, 4.55, 0]} castShadow />
		{[[-3.7, -0.9], [3.7, -0.9], [-3.7, 0.9], [3.7, 0.9]].map(([x, z], i) => <mesh key={i} material={mat("#c0c8d2", 0.4)} position={[x, 2.07, z]}><cylinderGeometry args={[0.14, 0.14, 4.15, 10]} /></mesh>)}
		<Plaque pos={[0, 4.12, 1.15]} l={4.4} h={0.7} tex={affiche(["INFO 20 H"], "#d8283c", "#ffffff", 600, 100, false)} cle="info20b" ep={0.04} />
		<Plaque pos={[0, 7.2, -7.85]} l={11} h={5.2} tex={affiche(["FLASH INFO", "UNE VOIX", "VIOLETTE !"], "#7b3fe8", "#ffffff", 900, 440, false)} cle="ecran-info" ep={0.1} emis={0.5} />
		{[-9, 9].map((x) => <group key={x} position={[x, 0, -3]}>
			<mesh material={mat("#2c3340", 0.4)} position={[0, 3.5, 0]}><cylinderGeometry args={[0.12, 0.12, 7, 10]} /></mesh>
			<mesh geometry={rbox(1.6, 1.2, 1.2, 0.1)} material={mat("#1c1b22", 0.4)} position={[0, 7.2, 0]} rotation={[0.4, x > 0 ? -0.6 : 0.6, 0]} />
			<pointLight color="#fff2d6" intensity={30} distance={18} position={[0, 7, 1]} />
		</group>)}
	</Piece>
);
const Machine: React.FC<{pos: THREE.Vector3; niveau: number; titre?: string; rot?: number}> = ({pos, niveau, titre, rot = -35}) => (
	<group position={pos.toArray()} rotation={[0, rad(rot), 0]}>
		<mesh geometry={rbox(2.4, 3.6, 1.6, 0.15)} material={mat("#e8ecf2", 0.4)} position={[0, 2.2, 0]} castShadow receiveShadow />
		<mesh geometry={rbox(2.6, 0.3, 1.8, 0.08)} material={mat("#9aa6b4", 0.4)} position={[0, 0.35, 0]} castShadow />
		{[[-1, -0.7], [1, -0.7], [-1, 0.7], [1, 0.7]].map(([x, z], i) => <mesh key={i} material={mat("#2c3340", 0.5)} position={[x, 0.2, z]}><sphereGeometry args={[0.2, 10, 8]} /></mesh>)}
		<Plaque pos={[0, 2.6, 0.82]} l={2.1} h={1.4} tex={ecran(niveau, titre)} cle={`ecran${Math.round(niveau * 40)}${titre ?? ""}`} ep={0.03} emis={0.9} />
		<mesh material={mat("#4fb3ff", 0.3, 1.2)} position={[0.8, 4.2, 0]}><sphereGeometry args={[0.16, 12, 10]} /></mesh>
		<mesh material={mat("#c0c8d2", 0.4)} position={[-0.9, 4.6, 0]}><cylinderGeometry args={[0.06, 0.06, 1.2, 8]} /></mesh>
	</group>
);
const Hopital: React.FC = () => (
	<Piece origine={HOPITAL} l={20} p={16} mur={papierPeint("#e3f4ee", "#d3ece3")} murCle="pp-hopital" sol={carrelage("#f4f8f6", "#dbe9e4")} solCle="sol-hopital" fenetre="jour">
		<Lit pos={[0, 0, -2]} couleur="#bfe3f5" />
		<Plaque pos={[4.5, 7, -7.85]} l={3.6} h={2.2} tex={affiche(["CHAMBRE 13", "SILENCE"], "#ffffff", "#2f8a6a", 600, 370)} cle="ch13" />
		<Plaque pos={[-4.6, 6.6, -7.85]} l={2.8} h={2.0} tex={affiche(["♥", "CLÉMENCE"], "#ff8fb1", "#ffffff", 500, 360)} cle="clem-mur" />
	</Piece>
);

// ---------------------------------------------------------------- repères
type Lieu = "place" | "chambre" | "chambre_nuit" | "classe" | "cantine" | "plateau" | "hopital";
type Plan = {t: number; lieu: Lieu; cam: (d: number, k: number, t: number) => Cam; jeu: (t: number, d: number, k: number) => React.ReactNode; filtre?: "tele" | "colere" | "info"; r?: number};
const CLEM_COL = gauche(L_COL, 0, 3.0);
const FOULE_SANS_HUGO = FOULE.filter((_, i) => i !== 5 && i !== 6);
const MILIEU_LC = L_COL.clone().lerp(CLEM_COL, 0.5);
// plateau télé
const P_PRES = PT(-2.0, -2.0, 0.9), P_LUC_TV = PT(1.4, -2.0, 0.9), P_CLEM_TV = PT(2.6, -0.3, 0.0);
// hôpital : Clémence couchée (tête vers -z), Lucas à sa droite (côté -x), le docteur et la machine côté +x
const P_CLEM_LIT = HO(0, -1.35, 2.45), P_LUC_HO = HO(-3.4, 0.2), P_DOC = HO(3.8, -1.0), P_MACH = HO(4.6, -5.2);
const TETE_LIT = HO(0, -5.0, 2.9);
const BB = BOULANGERIE, BILLBOARD = V(-7, 0, -6);

const Panneau: React.FC = () => (
	<group position={BILLBOARD.toArray()}>
		{[-2.4, 2.4].map((x) => <mesh key={x} material={mat("#5a5f66", 0.4)} position={[x, 3, 0]}><cylinderGeometry args={[0.15, 0.15, 6, 10]} /></mesh>)}
		<Plaque pos={[0, 8.2, 0]} l={6} h={4.6} tex={affiche(["FEUTRES", "LUCAS", "100 % VIOLET"], "#8a4dff", "#ffffff", 620, 480)} cle="pub-feutres" ep={0.2} />
	</group>
);
const Banderole: React.FC = () => (
	<Plaque pos={[3, 6.6, -6]} l={8} h={1.6} tex={affiche(["VIOLET ? ESSAYEZ À DEUX !"], "#ffffff", "#8a4dff", 900, 180)} cle="banderole" ep={0.1} />
);

const PLANS: Plan[] = [
	// 0 — la règle (rappel)
	{t: 0, lieu: "place", r: 1, cam: (d, k) => glisse(C(V(0, 15, 44), V(0, 3, -8), 50), C(V(2, 9, 26), V(0, 3.5, -10), 50), k),
		jeu: (t) => (<>
			{A(t, KIDS[3], {nom: "pa", pos: V(-6, 0, 5), lacet: 20, a: marche(t), energie: bla(t, 0.4, 1.2)})}
			<PoufDe pos={V(-6, 0, 5)} lacet={20} t={t} t0={0.6} couleur={BLEU} />
			{A(t, KIDS[5], {nom: "pb", pos: V(7, 0, 0), lacet: -30, energie: bla(t, 1.1, 1.9)})}
			<PoufDe pos={V(7, 0, 0)} lacet={-30} t={t} t0={1.2} couleur={ROUGE} />
			{A(t, KIDS[1], {nom: "pc", pos: V(-12, 0, -6), lacet: 60, a: marche(t + 1)})}
		</>)},
	// 1 — la mienne est sortie grise
	{t: 2.237, lieu: "place", r: 1.4, cam: (d, k) => glisse(face(L_COL, 0, 3.4, 0.2, -1.2, 40, 3), face(L_COL, 0, 3.0, 0.2, -1.0, 38, 3), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: L_COL, lacet: 0, yeux: "triste", bouche: "ligne"})}
			<Pouf centre={bouche(L_COL, 0).add(V(1.7, 0.7, 0.2))} k={0.45} couleur={GRIS} taille={0.8} />
		</>)},
	// 2 — devant Hugo, j'allais la rendre rouge
	{t: 3.42, lieu: "place", filtre: "colere", cam: (d, k) => glisse(face(P_HUGO_COL, 200, 4.0, 0.3, 0.6, 40, 3), face(P_HUGO_COL, 200, 3.3, 0.3, 0.5, 38, 3), k),
		jeu: (t) => A(t, HUGO, {nom: "hugo", pos: P_HUGO_COL, lacet: 200, yeux: "malin", bouche: "malin", a: {cou: [0, 0, -8]}})},
	// 3 — pour la vie
	{t: 5.2, lieu: "place", filtre: "colere", r: 1.3, cam: (d) => {const c = face(L_COL, 0, 2.6, 0, 0, 34, 4); c.pos.add(secousse(d, 0.06)); return c;},
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: L_COL, lacet: 0, yeux: "colere", bouche: "colere", ouverts: true, ampl: 0.6})},
	// 4 — j'ai ouvert la bouche
	{t: 5.96, lieu: "place", filtre: "colere", r: 1.3, cam: (d, k) => {const c = glisse(face(L_COL, 0, 2.4, 0, 0, 34, 4), face(L_COL, 0, 1.9, -0.1, 0, 32, 4), k); c.pos.add(secousse(d, 0.08)); return c;},
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: L_COL, lacet: 0, yeux: "colere", bouche: t > 6.3 ? "grand_o" : "colere", ouverts: true, ampl: 0.6})},
	// 5 — et Clémence m'a pris la main (les deux mains)
	{t: 6.91, lieu: "place", r: 1.0, cam: (d, k) => glisse(C(MILIEU_LC.clone().add(V(0, 3.4, 12.5)), MILIEU_LC.clone().add(V(0, 2.9, 0)), 40, 2), C(MILIEU_LC.clone().add(V(0, 3.2, 10.5)), MILIEU_LC.clone().add(V(0, 2.7, 0)), 38, 3), k),
		jeu: (t, d) => LC(t, L_COL, 0, {yeux: "colere", bouche: "colere"}, {yeux: "determine", bouche: "ligne", a: {brasD: [lerp(40, 6, doux(k01(d, 0, 0.5))), 14]}})},
	// 6 — pouf (violet)
	{t: 8.3, lieu: "place", r: 1.0, cam: (d) => {const c = C(MILIEU_LC.clone().add(V(0, 7.6, 16)), MILIEU_LC.clone().add(V(-0.6, 4.6, 0)), 46, 0); c.pos.add(secousse(d, d < 0.5 ? 0.12 * (0.5 - d) : 0)); return c;},
		jeu: (t) => (<>
			{LC(t, L_COL, 0, {yeux: "surpris", bouche: "grand_o", ouverts: true}, {yeux: "content", bouche: "sourire"})}
			<PoufDe pos={L_COL} lacet={0} t={t} t0={8.43} couleur={VIOLET} taille={1.5} duree={2.4} monte={1.6} ecart={-75} />
			{FOULE_SANS_HUGO.filter((_, i) => i !== 3 && i !== 4).map((f, i) => A(t, KIDS[i % KIDS.length], {nom: "k" + i, pos: f.p, lacet: f.lacet, yeux: t > 8.6 ? "choque" : "malin", bouche: t > 8.6 ? "grand_o" : "malin", ouverts: true, a: {buste: [t > 8.6 ? -10 : 0, 0]}}))}
		</>)},
	// 7 — violet
	{t: 9.4, lieu: "place", r: 1.4, cam: (d, k) => glisse(face(L_COL, 0, 3.6, 0.2, 1.2, 40, 3), face(L_COL, 0, 3.1, 0.2, 1.0, 38, 3), k),
		jeu: (t) => (<>
			{LC(t, L_COL, 0, {yeux: "surpris", bouche: "o", ouverts: true}, {yeux: "content", bouche: "grand_sourire", regard: "droite"})}
			<Pouf centre={bouche(L_COL, 0).add(V(-1.8, 1.0, 0.2))} k={0.42} couleur={VIOLET} taille={0.9} />
		</>)},
	// 8 — Hugo a voulu rire
	{t: 10.69, lieu: "place", cam: () => face(P_HUGO_COL, 200, 3.6, -0.2, 1.4, 42, 2),
		jeu: (t) => A(t, HUGO, {nom: "hugo", pos: P_HUGO_COL, lacet: 200, yeux: "rire", bouche: "rire", a: {brasD: [12, 12], brasG: [12, 12], buste: [-8, 0]}})},
	// 9 — pouf, rose pâle
	{t: 11.6, lieu: "place", cam: (d, k) => glisse(face(P_HUGO_COL, 200, 3.4, 0, 1.6, 42, 2), face(P_HUGO_COL, 200, 2.9, 0, 1.3, 40, 2), k),
		jeu: (t) => (<>
			{A(t, HUGO, {nom: "hugo", pos: P_HUGO_COL, lacet: 200, yeux: t > 12.2 ? "gene" : "rire", bouche: t > 12.2 ? "vague" : "rire", a: {brasD: [8, 8], brasG: [8, 8]}})}
			<PoufDe pos={P_HUGO_COL} lacet={200} t={t} t0={11.74} couleur={ROSE_PALE} taille={0.4} duree={1.6} monte={0.8} ecart={-60} />
		</>)},
	// 10 — le violet, ça n'existait pas
	{t: 13.31, lieu: "place", r: 1.0, cam: (d, k) => glisse(C(L_COL.clone().add(V(0.5, 4.9, -1.5)), L_COL.clone().add(V(-0.5, 4.0, 7.5)), 46, 1), C(L_COL.clone().add(V(0.5, 4.9, -1.5)), L_COL.clone().add(V(2.0, 4.0, 7.5)), 46, 1), k),
		jeu: (t) => (<>{FOULE_SANS_HUGO.map((f, i) => A(t, KIDS[i % KIDS.length], {nom: "k" + i, pos: f.p, lacet: f.lacet, yeux: (["choque", "surpris", "amoureux", "choque"] as const)[i % 4], bouche: (["grand_o", "o", "grand_sourire", "grand_o"] as const)[i % 4], ouverts: true}))}</>)},
	// 11 — le soir même, j'étais aux infos
	{t: 14.77, lieu: "plateau", filtre: "info", r: 1.0, cam: (d, k) => glisse(C(PT(0, 16, 7), PT(0, -2, 4.4), 46, 0), C(PT(0, 13, 6.4), PT(0, -2, 4.6), 44, 0), k),
		jeu: (t) => (<>
			{A(t, PRESENTATEUR, {nom: "pres", pos: P_PRES, lacet: 10, yeux: "content", bouche: "grand_sourire", energie: bla(t, 14.8, 15.9), a: {brasD: [70, -20]}})}
			{A(t, LUCAS, {nom: "lucas", pos: P_LUC_TV, lacet: -8, yeux: "content", bouche: "sourire"})}
		</>)},
	// 12 — le présentateur m'a demandé de dire bonjour
	{t: 16.48, lieu: "plateau", filtre: "info", cam: () => C(PT(-0.2, 7.4, 5.0), PT(-0.2, -1.8, 4.6), 40, 1),
		jeu: (t) => (<>
			{A(t, PRESENTATEUR, {nom: "pres", pos: P_PRES, lacet: -30, yeux: "content", bouche: "a", energie: bla(t, 16.5, 17.9), a: {brasD: [80, -30]}})}
			{A(t, LUCAS, {nom: "lucas", pos: P_LUC_TV, lacet: 10, yeux: "content", bouche: "sourire", a: {brasG: [0, 4]}})}
		</>)},
	// 13 — ma main gauche sortait du cadre (bonjour violet)
	{t: 18.34, lieu: "plateau", filtre: "info", r: 1.3, cam: (d, k) => glisse(C(PT(3.6, 5.6, 4.8), P_LUC_TV.clone().add(V(-0.6, 4.4, 0)), 40, 2), C(PT(3.4, 5.0, 4.6), P_LUC_TV.clone().add(V(-0.4, 4.2, 0)), 40, 2), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: P_LUC_TV, lacet: 0, yeux: "content", bouche: "grand_sourire", energie: bla(t, 18.3, 18.8), a: {brasG: [-6, 24], buste: [0, -6]}})}
			<PoufTete pos={P_LUC_TV} lacet={0} t={t} t0={18.4} couleur={VIOLET} taille={0.7} duree={1.5} />
		</>)},
	// 14 — Clémence était sous la table (vue de côté, derrière le bureau)
	{t: 19.8, lieu: "plateau", r: 1.0, cam: () => C(PT(2.0, 9.5, 2.6), PT(2.0, -0.6, 2.6), 44, 1),
		jeu: (t) => (<>
			{A(t, PRESENTATEUR, {nom: "pres", pos: P_PRES, lacet: 0, yeux: "content", bouche: "a", energie: bla(t, 19.8, 21.0)})}
			{A(t, LUCAS, {nom: "lucas", pos: P_LUC_TV, lacet: 0, yeux: "content", bouche: "grand_sourire", a: {brasG: [-6, 24]}})}
			{A(t, CLEMENCE, {nom: "clemence", pos: P_CLEM_TV, lacet: 0, yeux: "blase", bouche: "ligne", a: {jambeD: -90, jambeG: -90, brasD: [190, 12]}})}
		</>)},
	// 15 — toute la ville voulait du violet
	{t: 21.41, lieu: "place", r: 1.0, cam: (d, k) => glisse(C(V(4, 12, 30), V(0, 3.5, -4), 48, 0), C(V(3, 10, 24), V(0, 3.8, -5), 48, 0), k),
		jeu: (t) => (<>
			<Banderole />
			{paire(t, V(-7, 0, 2), 20, KIDS[0], KIDS[2], {yeux: "determine", bouche: "o"}, {yeux: "determine", bouche: "o"}, 3.4, "v1")}
			{paire(t, V(5, 0, 4), -20, DAME, MENTEUR, {yeux: "content", bouche: "a"}, {yeux: "gene", bouche: "vague"}, 3.6, "v2")}
			{paire(t, V(-1, 0, -6), 10, KIDS[5], KIDS[7], {yeux: "malin", bouche: "a"}, {yeux: "content", bouche: "a"}, 3.4, "v3")}
			<PoufTete pos={V(-7, 0, 2)} lacet={20} t={t} t0={21.7} couleur={BLEU} taille={0.6} />
			<PoufTete pos={V(5, 0, 4)} lacet={-20} t={t} t0={22.1} couleur={ROUGE} taille={0.6} cote={1} />
		</>)},
	// 16 — le principal a tenu la main du boulanger
	{t: 22.46, lieu: "place", r: 1.0, cam: (d, k) => {const m = gauche(BB, 70, 1.8); return glisse(C(m.clone().add(dir(70).multiplyScalar(14)).add(V(0, 5.2, 0)), m.clone().add(V(0, 4.4, 0)), 44, 1), C(m.clone().add(dir(70).multiplyScalar(12.6)).add(V(0, 5.0, 0)), m.clone().add(V(0, 4.6, 0)), 42, 1), k);},
		jeu: (t) => paire(t, BB, 70, BOULANGER, PRINCIPAL, {nom: "boulanger", yeux: "gene", bouche: "vague"}, {nom: "principal", yeux: "blase", bouche: "ligne"}, 3.6, "pb")},
	// 17 — pouf, marron
	{t: 24.15, lieu: "place", r: 1.2, cam: (d, k) => {const m = gauche(BB, 70, 1.8); return glisse(C(m.clone().add(dir(70).multiplyScalar(10.5)).add(V(0, 5.6, 0)), m.clone().add(V(0, 5.2, 0)), 42, 2), C(m.clone().add(dir(70).multiplyScalar(9.6)).add(V(0, 5.6, 0)), m.clone().add(V(0, 5.4, 0)), 40, 2), k);},
		jeu: (t) => (<>
			{paire(t, BB, 70, BOULANGER, PRINCIPAL, {nom: "boulanger", yeux: t > 24.8 ? "choque" : "gene", bouche: t > 24.8 ? "grand_o" : "vague", ouverts: true}, {nom: "principal", yeux: t > 24.8 ? "gene" : "blase", bouche: "dents"}, 3.6, "pb")}
			<Pouf centre={tete(gauche(BB, 70, 1.8), 1.1).add(dir(70).multiplyScalar(1.2)).add(V(0, 0.4, 0))} k={k01(t, 24.21, 26.0)} couleur={MARRON} taille={1.0} dir={V(0, 1, 0.3).normalize()} />
		</>)},
	// 18 — les menteurs ont essayé à deux
	{t: 25.79, lieu: "place", r: 1.2, cam: (d, k) => {const m = gauche(V(9, 0, 8), -30, 1.8); return glisse(C(m.clone().add(dir(-30).multiplyScalar(13)).add(V(0, 5.0, 0)), m.clone().add(V(0, 4.4, 0)), 44, 1), C(m.clone().add(dir(-30).multiplyScalar(12)).add(V(0, 5.0, 0)), m.clone().add(V(0, 4.6, 0)), 42, 1), k);},
		jeu: (t) => (<>
			{paire(t, V(9, 0, 8), -30, MENTEUR, MENTEUR, {yeux: "malin", bouche: "malin"}, {yeux: "malin", bouche: "malin"}, 3.6, "mt")}
			<Plaque pos={tete(V(9, 0, 8), 1.06).add(V(1.2, 1.6, 0.4)).toArray() as [number, number, number]} rot={[0, -30, 8]} l={1.4} h={0.8} tex={affiche(["PASTILLES", "BLEUES"], "#4fb3ff", "#ffffff", 300, 180, false)} cle="pastilles" ep={0.2} />
		</>)},
	// 19 — pouf, rouge. Mais en stéréo
	{t: 27.05, lieu: "place", r: 1.25, cam: (d, k) => {const m = gauche(V(9, 0, 8), -30, 1.8); return glisse(C(m.clone().add(dir(-30).multiplyScalar(10.5)).add(V(0, 5.0, 0)), m.clone().add(V(0, 4.8, 0)), 44, 1), C(m.clone().add(dir(-30).multiplyScalar(9.6)).add(V(0, 5.0, 0)), m.clone().add(V(0, 4.9, 0)), 42, 1), k);},
		jeu: (t) => (<>
			{paire(t, V(9, 0, 8), -30, MENTEUR, MENTEUR, {yeux: "content", bouche: "grand_sourire"}, {yeux: "content", bouche: "grand_sourire"}, 3.6, "mt")}
			<PoufDe pos={V(9, 0, 8)} lacet={-30} t={t} t0={27.14} couleur={ROUGE} taille={0.75} corps={1.06} ecart={-70} monte={0.7} duree={2.2} />
			<PoufDe pos={gauche(V(9, 0, 8), -30, 3.6)} lacet={-30} t={t} t0={27.2} couleur={ROUGE} taille={0.75} corps={1.06} ecart={70} monte={0.7} duree={2.2} />
		</>)},
	// 20 — papi a pris la main de Mamie pendant le Monopoly. Rouge.
	{t: 29.38, lieu: "place", r: 1.0, cam: () => C(fr(-12.8, -10.4, CAFE).add(V(0, 6.6, 0)), fr(-2.7, -0.3, CAFE).add(V(0, 3.6, 0)), 46, 0),
		jeu: (t) => (<>
			<group position={fr(-2.7, -0.3, CAFE).toArray()}><mesh geometry={rbox(3.0, 0.2, 3.0, 0.06)} material={mat("#ffffff", 0.6)} position={[0, 2.4, 0]} castShadow receiveShadow /><mesh material={mat("#c0c4cc", 0.4)} position={[0, 1.2, 0]}><cylinderGeometry args={[0.12, 0.12, 2.4, 10]} /></mesh></group>
			<JeuDePlateau pos={fr(-2.7, -0.3, CAFE).add(V(0, 2.55, 0))} />
			{A(t, PAPI, {nom: "papi", pos: fr(-1.0, -2.2, CAFE), lacet: -60, yeux: t > 31.2 ? "colere" : "amoureux", bouche: t > 31.2 ? "colere" : "sourire", a: {brasD: [80, -6]}})}
			{A(t, MAMIE, {nom: "mamie", pos: fr(-4.6, 1.4, CAFE), lacet: 120, yeux: t > 31.2 ? "choque" : "amoureux", bouche: t > 31.2 ? "grand_o" : "sourire", ouverts: true, a: {brasG: [80, 6]}})}
			<PoufDe pos={fr(-1.0, -2.2, CAFE)} lacet={-60} t={t} t0={31.21} couleur={ROUGE} taille={1.0} corps={1.04} monte={1.0} ecart={-30} />
		</>)},
	// 21 — elle l'a lâchée
	{t: 31.84, lieu: "place", cam: (d, k) => glisse(face(fr(-4.6, 1.4, CAFE), 120, 3.8, 0.3, 0.8, 42, 3), face(fr(-4.6, 1.4, CAFE), 120, 3.2, 0.3, 0.6, 40, 3), k),
		jeu: (t) => A(t, MAMIE, {nom: "mamie", pos: fr(-4.6, 1.4, CAFE), lacet: 135, yeux: "blase", bouche: "ligne", regard: "droite", a: {cou: [0, -25, 0]}})},
	// 22 — les jumelles de la boulangerie ont essayé
	{t: 32.93, lieu: "place", r: 1.2, cam: (d, k) => {const m = gauche(V(-13, 0, 8), 60, 1.5); return glisse(C(m.clone().add(dir(60).multiplyScalar(11.5)).add(V(0, 4.4, 0)), m.clone().add(V(0, 3.4, 0)), 44, 1), C(m.clone().add(dir(60).multiplyScalar(10.5)).add(V(0, 4.2, 0)), m.clone().add(V(0, 3.6, 0)), 42, 1), k);},
		jeu: (t) => paire(t, V(-13, 0, 8), 60, JUMELLE, JUMELLE, {yeux: "determine", bouche: "o"}, {yeux: "determine", bouche: "o"}, 3.0, "jm")},
	// 23 — pouf, beige. Elles en ont pleuré
	{t: 34.5, lieu: "place", r: 1.25, cam: (d, k) => {const m = gauche(V(-13, 0, 8), 60, 1.5); return glisse(C(m.clone().add(dir(60).multiplyScalar(9)).add(V(0, 4.4, 0)), m.clone().add(V(0, 4.0, 0)), 42, 2), C(m.clone().add(dir(60).multiplyScalar(8.2)).add(V(0, 4.3, 0)), m.clone().add(V(0, 4.1, 0)), 40, 2), k);},
		jeu: (t) => (<>
			{paire(t, V(-13, 0, 8), 60, JUMELLE, JUMELLE, {yeux: t > 35.9 ? "pleure" : "choque", bouche: t > 35.9 ? "triste" : "grand_o", ouverts: true}, {yeux: t > 35.9 ? "pleure" : "choque", bouche: t > 35.9 ? "triste" : "grand_o", ouverts: true}, 3.0, "jm")}
			<Pouf centre={tete(gauche(V(-13, 0, 8), 60, 1.5), 0.86).add(dir(60).multiplyScalar(1.0)).add(V(0, 0.6, 0))} k={k01(t, 34.61, 36.4)} couleur={BEIGE} taille={0.8} dir={V(0, 1, 0.2).normalize()} />
		</>)},
	// 24 — Hugo a essayé avec toute sa bande
	{t: 37.08, lieu: "place", r: 1.0, cam: (d, k) => glisse(C(L_COL.clone().add(V(0, 3.6, 28)), L_COL.clone().add(V(0, 3.4, 5)), 44, 0), C(L_COL.clone().add(V(0, 3.6, 25)), L_COL.clone().add(V(0, 3.6, 5)), 42, 0), k),
		jeu: (t) => (<>
			{[-5.1, -1.7, 1.7, 5.1].map((x, i) => A(t, i === 1 ? HUGO : KIDS[[5, 0, 1, 3][i]], {nom: "bd" + i, pos: L_COL.clone().add(V(x, 0, 5)), lacet: 0, yeux: "determine", bouche: "colere", a: {brasD: i > 0 ? [6, 14] : [0, 0], brasG: i < 3 ? [6, 14] : [0, 0]}}))}
		</>)},
	// 25 — pouf, pouf, pouf. Rouge, rouge, rouge
	{t: 38.55, lieu: "place", r: 1.0, cam: (d) => {const c = C(L_COL.clone().add(V(0, 3.8, 24)), L_COL.clone().add(V(0, 4.6, 5)), 44, 0); c.pos.add(secousse(d, 0.03)); return c;},
		jeu: (t) => (<>
			{[-5.1, -1.7, 1.7, 5.1].map((x, i) => A(t, i === 1 ? HUGO : KIDS[[5, 0, 1, 3][i]], {nom: "bd" + i, pos: L_COL.clone().add(V(x, 0, 5)), lacet: 0, yeux: t > 40 ? "blase" : "colere", bouche: "colere", a: {brasD: i > 0 ? [6, 14] : [0, 0], brasG: i < 3 ? [6, 14] : [0, 0]}}))}
			{[[-3.4, 38.65], [0, 38.96], [3.4, 39.28]].map(([x, t0], j) => <Pouf key={j} centre={L_COL.clone().add(V(x, 5.6, 5.6))} k={Math.min(0.6, (t - t0) / 1.4)} couleur={ROUGE} taille={0.8} dir={V(0, 1, 0.2).normalize()} />)}
		</>)},
	// 26 — moi, il me suffisait de Clémence
	{t: 41.55, lieu: "place", r: 1.0, cam: (d, k) => glisse(C(V(1.5, 3.4, 15), V(1.5, 3.4, 0), 42, 2), C(V(1.5, 3.4, 13), V(1.5, 3.6, 0.5), 40, 2), k),
		jeu: (t, d) => LC(t, V(0, 0, -2 + d * 0.9), 0, {yeux: "content", bouche: "grand_sourire", a: {...marche(t, 16), brasG: [6, 14]}}, {yeux: "amoureux", bouche: "sourire", a: {...marche(t + 0.4, 16), brasD: [6, 14]}})},
	// 27 — à la cantine, on me servait en premier
	{t: 43.65, lieu: "cantine", r: 1.0, cam: (d, k) => glisse(C(CA(-3.5, -14, 5.8), CA(-5.5, -4.4, 4.2), 46, 0), C(CA(-4.0, -13.4, 5.8), CA(-5.6, -4.4, 4.3), 44, 0), k),
		jeu: (t) => (<>
			{A(t, CANTINIERE, {nom: "cantiniere", pos: CA(-8.6, -8.4), lacet: 25, yeux: "amoureux", bouche: "grand_sourire", a: {brasD: [80, 0], brasG: [80, 0]}})}
			{LC(t, CA(-4.4, -4.4), 180, {yeux: "content", bouche: "grand_sourire", a: {brasD: [70, 0], brasG: [6, 14]}}, {yeux: "blase", bouche: "ligne"})}
			<Plateau pos={CA(-4.4, -5.6, 3.1)} plein />
			{[0, 1, 2].map((i) => A(t, KIDS[[2, 4, 7][i]], {nom: "q" + i, pos: CA(-4.4 + (i - 1) * 2.6, -0.6 + i * 1.4), lacet: 180, yeux: "blase", bouche: "ligne"}))}
		</>)},
	// 28 — le prof m'interrogeait juste pour la couleur
	{t: 45.27, lieu: "classe", r: 1.0, cam: (d, k) => (d < 1.0 ? C(CL(1.0, -4, 7.6), CL(0, 7.6, 4.2), 44, 1) : face(CL(5.5, -9.2), 0, 4.0, 0.2, -0.6, 40, 3, 1.08)),
		jeu: (t) => (<>
			{LC(t, CL(1.5, 7.6), 180, {yeux: "content", bouche: "sourire", energie: bla(t, 45.3, 46.2), a: {brasD: [165, 0], brasG: [6, 14]}}, {yeux: "blase", bouche: "ligne"})}
			<PoufTete pos={CL(1.5, 7.6)} lacet={180} t={t} t0={45.45} couleur={VIOLET} taille={0.7} />
			{A(t, PROF, {nom: "prof", pos: CL(5.5, -9.2), lacet: 0, yeux: t > 46.2 ? "amoureux" : "content", bouche: "grand_sourire", a: {brasD: [40, -40], brasG: [40, -40]}})}
		</>)},
	// 29 — Hugo mangeait tout seul
	{t: 47.17, lieu: "cantine", cam: (d, k) => glisse(C(CA(9, 8.2, 6.2), CA(9, 2.4, 3.4), 40, 2), C(CA(9, 6.8, 5.2), CA(9, 2.4, 3.6), 38, 2), k),
		jeu: (t) => (<>
			{A(t, HUGO, {nom: "hugo", pos: CA(9, 0.9), lacet: 0, yeux: "triste", bouche: "triste", a: {brasD: [50, 0], brasG: [50, 0]}})}
			<Plateau pos={CA(9, 2.6, 2.6)} />
			{[0, 1, 2].map((i) => A(t, KIDS[[0, 2, 6][i]], {nom: "ri" + i, pos: CA(-7 + i * 3.2, 1.0), lacet: 0, yeux: "rire", bouche: "rire"}))}
		</>)},
	// 30 — plus personne ne voulait de son rouge
	{t: 48.2, lieu: "cantine", r: 1.4, cam: () => face(CA(9, 0.9), 0, 3.2, 0.3, -1.0, 40, 3),
		jeu: (t) => (<>
			{A(t, HUGO, {nom: "hugo", pos: CA(9, 0.9), lacet: 0, yeux: "triste", bouche: "ligne", energie: bla(t, 48.9, 49.3)})}
			<PoufDe pos={CA(9, 0.9)} lacet={0} t={t} t0={49.05} couleur={ROUGE} taille={0.28} duree={1.0} ecart={60} monte={0.8} />
		</>)},
	// 31 — on me demandait des autographes
	{t: 49.95, lieu: "place", r: 1.0, cam: (d, k) => glisse(C(MILIEU_LC.clone().add(V(0.5, 3.8, 23)), MILIEU_LC.clone().add(V(0, 3.4, 1)), 44, 0), C(MILIEU_LC.clone().add(V(0.4, 3.8, 21)), MILIEU_LC.clone().add(V(0, 3.5, 1)), 42, 0), k),
		jeu: (t) => (<>
			{LC(t, L_COL, 0, {yeux: "content", bouche: "grand_sourire", a: {brasD: [35 + Math.sin(t * 12) * 6, -6], brasG: [6, 14]}}, {yeux: "blase", bouche: "ligne"})}
			{([[-3.8, 0.6, 80], [-3.4, 3.0, 125], [6.8, 0.6, -80], [6.4, 3.0, -125]] as const).map(([x, z, l], i) => {const p = L_COL.clone().add(V(x, 0, z)); return (<React.Fragment key={i}>
				{A(t, KIDS[[0, 2, 4, 6][i]], {nom: "fa" + i, pos: p, lacet: l, yeux: "amoureux", bouche: "grand_sourire", a: {brasD: [70, 0]}})}
				<Plaque pos={p.clone().add(dir(l).multiplyScalar(1.5)).add(gauche(V(0, 0, 0), l, -1.0)).add(V(0, 3.0, 0)).toArray() as [number, number, number]} rot={[-20, l, 0]} l={0.9} h={1.1} tex={affiche(["?"], "#ffffff", "#8a4dff", 200, 240)} cle="feuille" ep={0.02} />
			</React.Fragment>);})}
		</>)},
	// 32 — je signais de la main droite
	{t: 51.26, lieu: "place", r: 1.4, cam: (d, k) => glisse(face(L_COL, 0, 4.6, 0.6, -1.4, 44, 2, 1, 1.6), face(L_COL, 0, 4.1, 0.6, -1.2, 42, 2, 1, 1.6), k),
		jeu: (t) => (<>
			{LC(t, L_COL, 0, {yeux: "content", bouche: "sourire", a: {brasD: [38 + Math.sin(t * 14) * 5, -4], brasG: [6, 14]}}, {yeux: "blase", bouche: "ligne"})}
			<Plaque pos={L_COL.clone().add(V(-1.5, 2.3, 1.7)).toArray() as [number, number, number]} rot={[-70, 0, 0]} l={1.2} h={0.9} tex={affiche(["Lucas ★"], "#ffffff", "#8a4dff", 300, 220, false)} cle="autographe" ep={0.02} />
		</>)},
	// 32b — la gauche était prise
	{t: 52.45, lieu: "place", r: 1.4, cam: (d, k) => glisse(face(CLEM_COL, 0, 3.2, 0.2, 0.8, 40, 3, 0.8), face(CLEM_COL, 0, 2.8, 0.2, 0.6, 38, 3, 0.8), k),
		jeu: (t) => LC(t, L_COL, 0, {yeux: "content", bouche: "sourire", a: {brasD: [38 + Math.sin(t * 14) * 5, -4], brasG: [6, 14]}}, {yeux: "blase", bouche: "ligne", regard: "droite"})},
	// 33 — une marque de feutres m'a proposé un contrat
	{t: 53.82, lieu: "place", r: 1.0, cam: (d, k) => glisse(C(BILLBOARD.clone().add(V(2.6, 9.8, 20)), BILLBOARD.clone().add(V(2.0, 5.6, 0)), 46, 0), C(BILLBOARD.clone().add(V(2.4, 9.6, 18)), BILLBOARD.clone().add(V(2.0, 5.8, 0)), 44, 0), k),
		jeu: (t) => (<>
			<Panneau />
			{A(t, LUCAS, {nom: "lucas", pos: BILLBOARD.clone().add(V(2.6, 0, 1.4)), lacet: -20, yeux: "content", bouche: "grand_sourire", a: {brasD: [10, 20], brasG: [6, 14]}})}
			{A(t, CLEMENCE, {nom: "clemence", pos: gauche(BILLBOARD.clone().add(V(2.6, 0, 1.4)), -20, 3.0), lacet: -20, yeux: "blase", bouche: "ligne", a: {brasD: [6, 14]}})}
		</>)},
	// 34 — violets, évidemment
	{t: 55.45, lieu: "place", r: 1.3, cam: () => face(gauche(BILLBOARD.clone().add(V(2.6, 0, 1.4)), -20, 3.0), -20, 3.0, 0.2, -0.4, 40, 3, 0.8, 0.4),
		jeu: (t) => (<>
			<Panneau />
			{A(t, CLEMENCE, {nom: "clemence", pos: gauche(BILLBOARD.clone().add(V(2.6, 0, 1.4)), -20, 3.0), lacet: -20, yeux: "triste", bouche: "ligne", regard: "haut", a: {brasD: [6, 14]}})}
		</>)},
	// 35 — alors j'ai parlé
	{t: 57.25, lieu: "place", r: 1.3, cam: () => face(L_COL, 0, 3.4, 0.2, -1.0, 40, 3),
		jeu: (t) => (<>
			{LC(t, L_COL, 0, {yeux: "rire", bouche: "grand_sourire", energie: bla(t, 57.3, 58.1)}, {yeux: "blase", bouche: "ligne"})}
			<PoufTete pos={L_COL} lacet={0} t={t} t0={57.5} couleur={VIOLET} taille={0.7} duree={1.2} />
		</>)},
	// 36 — tout le temps
	{t: 58.1, lieu: "classe", r: 1.0, cam: () => C(CL(-0.5, 3.0, 5.4), CL(-0.5, -6.6, 4.0), 44, 1),
		jeu: (t) => (<>
			{LC(t, CL(-2.0, -6.6), 0, {yeux: "content", bouche: "grand_sourire", energie: bla(t, 58.1, 58.8), a: {brasD: [10, -6], brasG: [6, 14]}}, {yeux: "blase", bouche: "ligne"})}
			<PoufTete pos={CL(-2.0, -6.6)} lacet={0} t={t} t0={58.2} couleur={VIOLET} taille={0.6} duree={1.0} />
		</>)},
	// 37 — partout
	{t: 58.8, lieu: "cantine", r: 1.2, cam: () => C(CA(-5.9, -13, 6.2), CA(-5.9, -4.4, 4.2), 42, 1),
		jeu: (t) => (<>
			{LC(t, CA(-4.4, -4.4), 180, {yeux: "rire", bouche: "rire", energie: bla(t, 58.8, 59.4), a: {brasD: [10, -6], brasG: [6, 14]}}, {yeux: "blase", bouche: "ligne"})}
			<PoufTete pos={CA(-4.4, -4.4)} lacet={180} t={t} t0={58.9} couleur={VIOLET} taille={0.6} duree={1.0} />
		</>)},
	// 38 — Clémence accrochée à ma main (on la traîne)
	{t: 59.45, lieu: "place", r: 1.0, cam: (d, k) => {const p = V(-2 + d * 2.4, 0, 3); return C(gauche(p, 90, 1.5).add(V(11, 4.4, -5)), gauche(p, 90, 1.5).add(V(0, 3.0, 0)), 42, 2);},
		jeu: (t, d) => LC(t, V(-2 + d * 2.4, 0, 3), 90, {yeux: "content", bouche: "a", energie: bla(t, 59.5, 60.4), a: {...marche(t, 24, 10), brasG: [6, 14]}}, {yeux: "blase", bouche: "ligne", a: {...marche(t + 0.2, 10, 10), brasD: [30, 14], buste: [-12, 0]}})},
	// 39 — elle ne lâchait jamais. Même quand elle bâillait.
	{t: 61.04, lieu: "place", r: 1.3, cam: (d, k) => glisse(face(CLEM_COL, 0, 3.2, 0.2, 0.6, 40, 3, 0.8), face(CLEM_COL, 0, 2.7, 0.2, 0.4, 38, 3, 0.8), k),
		jeu: (t) => (<>
			{A(t, CLEMENCE, {nom: "clemence", pos: CLEM_COL, lacet: 0, yeux: t > 62.3 ? "blase" : "triste", bouche: t > 62.3 ? "grand_o" : "ligne", ouverts: t > 62.3, a: {brasD: [6, 14], cou: [t > 62.3 ? -10 : 0, 0, 0]}})}
			{A(t, LUCAS, {nom: "lucas", pos: L_COL, lacet: 0, yeux: "content", bouche: "sourire", energie: bla(t, 61, 63), a: {brasG: [6, 14]}})}
		</>)},
	// 40 — le soir, elle ne chantonnait plus en se brossant les dents
	{t: 63.14, lieu: "chambre_nuit", r: 1.3, cam: (d, k) => glisse(face(CH(3, 2), 0, 3.6, 0.2, 0.8, 40, 3, 0.8), face(CH(3, 2), 0, 3.0, 0.2, 0.6, 38, 3, 0.8), k),
		jeu: (t) => (<>
			{A(t, CLEMENCE, {nom: "clemence", pos: CH(3, 2), lacet: 0, yeux: "triste", bouche: "o"})}
			<group position={bouche(CH(3, 2), 0, 0.8).add(V(-0.1, 0.0, 0.1)).toArray()} rotation={[0, 0.5, Math.sin(t * 16) * 0.12]}>
				<mesh geometry={rbox(1.1, 0.14, 0.14, 0.04)} material={mat("#4fb3ff", 0.4)} position={[-0.55, 0, 0]} />
				<mesh geometry={rbox(0.24, 0.16, 0.18, 0.04)} material={mat("#ffffff", 0.6)} position={[0.05, 0.04, 0]} />
			</group>
			{[0, 1, 2].map((i) => <mesh key={i} material={mat("#ffffff", 0.6)} position={bouche(CH(3, 2), 0, 0.8).add(V(0.25 + i * 0.12, -0.12 + (i % 2) * 0.1, 0.1)).toArray()}><sphereGeometry args={[0.09, 10, 8]} /></mesh>)}
		</>)},
	// 41 — en classe, elle s'endormait (assise, la tête sur la table, vue de côté)
	{t: 65.46, lieu: "classe", r: 1.0, cam: (d, k) => glisse(C(CL(1.8, 10.4, 5.6), CL(-6, 5.6, 2.8), 42, 2), C(CL(1.2, 10.0, 5.4), CL(-6, 5.6, 2.8), 40, 2), k),
		jeu: (t) => (<>
			{A(t, CLEMENCE, {nom: "clemence", pos: CL(-6, 6.3, 0.3), lacet: 180, yeux: "neutre", bouche: "ligne", dort: true, ampl: 0.3, a: {jambeD: -90, jambeG: -90, buste: [40, 0], brasD: [80, 0], brasG: [80, 0]}})}
			{[0, 1, 2].map((i) => {const k = ((t - 65.4) * 0.6 + i / 3) % 1; return <Plaque key={i} pos={CL(-6.4 + k * 0.6, 4.6, 4.0 + k * 2.2).toArray() as [number, number, number]} rot={[0, 90, 0]} l={0.5 + k * 0.3} h={0.5 + k * 0.3} tex={affiche(["Z"], "#e8f4ff", "#5b6fd6", 128, 128, false)} cle="z" ep={0.01} />;})}
		</>)},
	// 42 — la maîtresse a écrit dans son cahier
	{t: 66.8, lieu: "classe", r: 1.0, cam: (d, k) => glisse(C(CL(5.5, -5.6, 6.4), CL(5.5, -7.0, 3.0), 36, 0), C(CL(5.5, -5.9, 5.8), CL(5.5, -7.0, 3.0), 34, 0), k),
		jeu: () => <Plaque pos={CL(5.5, -7.0, 3.0).toArray() as [number, number, number]} rot={[-90, 0, 0]} l={2.0} h={1.5} tex={cahier()} cle="cahier" ep={0.02} />},
	// 43 — ses dessins n'avaient plus de couleur
	{t: 69.28, lieu: "chambre_nuit", r: 1.0, cam: (d, k) => glisse(C(CH(0.2, -5.9, 5.0), CH(0.2, -7.0, 2.9), 36, 0), C(CH(0.2, -6.3, 4.4), CH(0.2, -7.0, 2.9), 36, 0), k),
		jeu: () => <Plaque pos={CH(0.2, -7.0, 2.9).toArray() as [number, number, number]} rot={[-90, 0, 0]} l={1.2} h={1.5} tex={dessinGris()} cle="dessin-gris" ep={0.02} />},
	// 44 — que des traits. Je croyais qu'elle grandissait.
	{t: 70.65, lieu: "chambre_nuit", r: 1.0, cam: (d, k) => glisse(C(CH(-4.5, 6.5, 6.4), CH(-0.2, -5.4, 3.0), 40, 1), C(CH(-4.0, 5.5, 6.2), CH(-0.2, -5.4, 3.0), 38, 1), k),
		jeu: (t, d) => (<>
			{A(t, CLEMENCE, {nom: "clemence", pos: CH(-0.2, -5.0, 0.15), lacet: 180, yeux: "triste", bouche: "ligne", regard: "bas", a: {jambeD: -90, jambeG: -90, brasD: [75 + Math.sin(t * 5) * 4, 0], buste: [14, 0]}})}
			<group position={CH(-0.2, -5.0).toArray()} rotation={[0, Math.PI, 0]}><mesh geometry={rbox(1.9, 0.2, 1.9, 0.05)} material={mat("#ff8fb1", 0.6)} position={[0, 1.6, 0]} castShadow /></group>
			<Plaque pos={CH(0.2, -7.0, 2.9).toArray() as [number, number, number]} rot={[-90, 0, 0]} l={1.2} h={1.5} tex={dessinGris()} cle="dessin-gris" ep={0.02} />
		</>)},
	// 45 — un soir, elle m'a demandé une histoire
	{t: 73.01, lieu: "chambre_nuit", cam: (d, k) => glisse(C(CH(9, 6.2, 9), CH(4.6, -2.0, 3.0), 44, 1), C(CH(8.4, 5.2, 6.6), CH(4.6, -2.0, 3.4), 40, 2), k),
		jeu: (t) => (<>
			{A(t, CLEMENCE, {nom: "clemence", pos: CH(5.5, -3.0, 0.55), lacet: -20, yeux: "content", bouche: "a", energie: bla(t, 73.1, 74.2), a: {jambeD: -90, jambeG: -90, brasD: [80, 0], brasG: [80, 0]}})}
			<Plaque pos={CH(5.0, -1.4, 3.6).toArray() as [number, number, number]} rot={[-20, -20, 0]} l={1.6} h={1.1} tex={affiche(["IL ÉTAIT", "UNE FOIS"], "#ff9a3c", "#ffffff", 320, 220)} cle="livre" ep={0.12} />
			{A(t, LUCAS, {nom: "lucas", pos: CH(-1.5, 4.0), lacet: 140, yeux: "neutre", bouche: "ferme"})}
		</>)},
	// 46 — sans me tenir la main. En gris.
	{t: 74.78, lieu: "chambre_nuit", r: 1.3, cam: (d, k) => glisse(face(CH(5.5, -3.0, 0.55), -20, 3.6, 0.3, -0.8, 40, 3, 0.8), face(CH(5.5, -3.0, 0.55), -20, 3.0, 0.3, -0.6, 38, 3, 0.8), k),
		jeu: (t) => (<>
			{A(t, CLEMENCE, {nom: "clemence", pos: CH(5.5, -3.0, 0.55), lacet: -20, yeux: "content", bouche: "sourire", regard: "gauche", a: {jambeD: -90, jambeG: -90, brasD: [80, 0], brasG: [80, 0]}})}
			<Plaque pos={CH(5.0, -1.4, 3.6).toArray() as [number, number, number]} rot={[-20, -20, 0]} l={1.6} h={1.1} tex={affiche(["IL ÉTAIT", "UNE FOIS"], "#ff9a3c", "#ffffff", 320, 220)} cle="livre" ep={0.12} />
		</>)},
	// 47 — j'ai dit : demain
	{t: 76.72, lieu: "chambre_nuit", r: 1.3, cam: () => face(CH(-1.5, 4.0), -40, 3.6, 0.2, 0.8, 40, 3),
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: CH(-1.5, 4.0), lacet: -40, yeux: "blase", bouche: "a", energie: energie("lucas", t), a: {brasD: [20, 30]}})},
	// 48 — en violet, c'est plus joli
	{t: 77.81, lieu: "chambre_nuit", r: 1.3, cam: (d, k) => glisse(face(CH(5.5, -3.0, 0.55), -20, 3.2, 0.3, -0.6, 38, 3, 0.8), face(CH(5.5, -3.0, 0.55), -20, 2.6, 0.3, -0.4, 36, 4, 0.8), k),
		jeu: (t, d) => A(t, CLEMENCE, {nom: "clemence", pos: CH(5.5, -3.0, 0.55), lacet: -20, yeux: d > 0.5 ? "triste" : "content", bouche: d > 0.5 ? "triste" : "sourire", regard: "gauche", a: {jambeD: -90, jambeG: -90, brasD: [lerp(80, 30, k01(d, 0.4, 1.2)), 0], brasG: [lerp(80, 30, k01(d, 0.4, 1.2)), 0]}})},
	// 49 — le lendemain
	{t: 79.56, lieu: "chambre", r: 1.25, cam: (d, k) => glisse(C(CH(0.5, 4.5, 9.5), CH(-4.8, -2.4, 2.4), 44, 1), C(CH(-0.4, 3.6, 8.6), CH(-5.0, -2.4, 2.6), 42, 1), k),
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: CH(-5.5, -0.4, 2.55), lacet: 0, couche: true, yeux: t > 80.3 ? "surpris" : "neutre", ouverts: true, bouche: "o", ampl: 0.3})},
	// 50 — elle ne m'a pas réveillé à 6 h (le réveil)
	{t: 80.6, lieu: "chambre", r: 1.0, cam: (d, k) => glisse(C(CH(-9.2, -2.6, 3.6), CH(-9.2, -5.25, 2.8), 40, 0), C(CH(-9.2, -3.2, 3.3), CH(-9.2, -5.25, 2.8), 38, 0), k),
		jeu: () => <Plaque pos={CH(-9.2, -5.28, 2.76).toArray() as [number, number, number]} rot={[-15, 0, 0]} l={1.3} h={0.8} tex={affiche(["9:47"], "#1c1b22", "#ff4a4a", 400, 240, false)} cle="reveil947" emis={0.6} />},
	// 51 — Clémence ne bouge pas
	{t: 81.4, lieu: "chambre", r: 1.0, cam: () => C(CH(7.2, 1.4, 7.6), CH(5.5, -4.4, 2.9), 42, 2),
		jeu: (t) => A(t, PALE, {nom: "clemence", pos: CH(5.5, -1.35, 2.45), lacet: 0, couche: true, dort: true, yeux: "neutre", bouche: "ligne", ampl: 0.1})},
	// 52 — à l'hôpital, le docteur a sorti la machine
	{t: 82.04, lieu: "hopital", r: 1.0, cam: (d, k) => glisse(C(HO(-0.6, 14, 8.6), HO(0.2, -1.6, 3.2), 48, 0), C(HO(-0.4, 12.5, 8.0), HO(0.4, -1.6, 3.4), 46, 0), k),
		jeu: (t, d) => (<>
			{A(t, PALE, {nom: "clemence", pos: P_CLEM_LIT, lacet: 0, couche: true, dort: true, yeux: "neutre", bouche: "ligne", ampl: 0.1})}
			{A(t, LUCAS, {nom: "lucas", pos: P_LUC_HO, lacet: 120, yeux: "peur", bouche: "vague"})}
			{A(t, DOCTEUR, {nom: "docteur", pos: P_DOC.clone().add(V(2.2 * (1 - doux(k01(d, 0, 1.4))), 0, 0)), lacet: -90, yeux: "determine", bouche: "ligne"})}
			<Machine pos={P_MACH.clone().add(V(3.4 * (1 - doux(k01(d, 0, 1.4))), 0, 0))} niveau={0.05} titre="LECTURE…" />
		</>)},
	// 53 — celle qui lit les couleurs cachées (l'écran)
	{t: 84.14, lieu: "hopital", r: 1.0, cam: (d, k) => {const e = P_MACH.clone().add(V(0, 2.1, 0)); const n = V(Math.sin(rad(-35)), 0, Math.cos(rad(-35))); return glisse(C(e.clone().add(n.clone().multiplyScalar(5.2)), e, 38, 0), C(e.clone().add(n.clone().multiplyScalar(4.2)), e, 36, 0), k);},
		jeu: (t, d) => <Machine pos={P_MACH} niveau={0.05} titre={d > 0.8 ? "COULEUR CACHÉE" : "LECTURE…"} />},
	// 54 — le docteur a soupiré
	{t: 85.65, lieu: "hopital", r: 1.3, cam: (d, k) => glisse(face(P_DOC, -110, 3.8, 0.3, 0.6, 40, 3, 1.08), face(P_DOC, -110, 3.2, 0.3, 0.5, 38, 3, 1.08), k),
		jeu: (t) => (<>
			{A(t, DOCTEUR, {nom: "docteur", pos: P_DOC, lacet: -110, yeux: "triste", bouche: "ligne", ampl: 0.5, a: {buste: [6, 0]}})}
			{Array.from({length: 4}, (_, i) => {const kk = ((t - 85.7) * 0.8 + i * 0.25) % 1; return <mesh key={i} material={mat("#ffffff", 0.6)} position={bouche(P_DOC, -110, 1.08).add(dir(-110).multiplyScalar(0.4 + kk * 1.2)).add(V(0, -kk * 0.4, 0)).toArray()} scale={0.15 * (1 - kk)}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.6 * (1 - kk)} /></mesh>;})}
		</>)},
	// 55 — un gris, ça change une fois. Un bleu, ça s'use.
	{t: 86.77, lieu: "hopital", r: 1.1, cam: (d, k) => glisse(C(HO(-0.6, 7.6, 6.6), HO(3.2, -2.4, 4.0), 44, 1), C(HO(0, 6.8, 6.4), HO(3.4, -2.4, 4.1), 42, 1), k),
		jeu: (t) => (<>
			{A(t, DOCTEUR, {nom: "docteur", pos: HO(3.0, -0.6), lacet: -20, yeux: "determine", bouche: "a", energie: bla(t, 86.8, 89.0)})}
			<Machine pos={P_MACH} niveau={0.05} />
			{A(t, PALE, {nom: "clemence", pos: P_CLEM_LIT, lacet: 0, couche: true, dort: true, yeux: "neutre", bouche: "ligne", ampl: 0.1})}
		</>)},
	// 56 — sa voix à elle était bleue. Bleu clair. (l'écran qui baisse)
	{t: 89.6, lieu: "hopital", r: 1.0, cam: (d, k) => {const e = P_MACH.clone().add(V(0, 2.1, 0)); const n = V(Math.sin(rad(-35)), 0, Math.cos(rad(-35))); return glisse(C(e.clone().add(n.clone().multiplyScalar(4.6)), e, 36, 0), C(e.clone().add(n.clone().multiplyScalar(3.6)), e, 34, 0), k);},
		jeu: (t, d) => <Machine pos={P_MACH} niveau={lerp(0.12, 0.04, k01(d, 0.2, 1.9))} />},
	// 57 — il n'en restait presque plus
	{t: 91.65, lieu: "hopital", r: 1.2, cam: (d, k) => glisse(C(TETE_LIT.clone().add(V(-0.6, 3.6, 2.4)), TETE_LIT, 38, 3), C(TETE_LIT.clone().add(V(-0.4, 3.0, 1.8)), TETE_LIT, 36, 3), k),
		jeu: (t) => (<>
			{A(t, PALE, {nom: "clemence", pos: P_CLEM_LIT, lacet: 0, couche: true, dort: true, yeux: "neutre", bouche: "ligne", ampl: 0.1})}
			<Pouf centre={TETE_LIT.clone().add(V(0.3, 0.9, 0.6))} k={0.5} couleur={BLEU_CLAIR} taille={0.18} />
		</>)},
	// 58 — le violet, ce n'était pas moi (musique coupée)
	{t: 93.28, lieu: "hopital", r: 1.3, cam: (d, k) => glisse(face(P_LUC_HO, 120, 3.2, 0.2, 0, 38, 4), face(P_LUC_HO, 120, 2.6, 0.1, 0, 36, 4), k),
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: P_LUC_HO, lacet: 120, yeux: "choque", bouche: "ligne", ouverts: true, ampl: 0.3})},
	// 59 — c'était son bleu, mélangé à mon gris
	{t: 94.88, lieu: "hopital", r: 1.0, cam: (d, k) => glisse(C(HO(1.8, 9.0, 6.0), HO(-1.4, -1.6, 4.6), 46, 1), C(HO(1.6, 8.0, 6.2), HO(-1.4, -1.6, 5.0), 44, 1), k),
		jeu: (t, d) => {
			const m = doux(k01(d, 0.3, 1.5)), centre = HO(-1.6, -1.2, 6.0);
			const bleu = HO(-0.8, -1.2, 3.4).lerp(centre, m), gris = bouche(P_LUC_HO, 120).lerp(centre, m);
			return (<>
				{A(t, PALE, {nom: "clemence", pos: P_CLEM_LIT, lacet: 0, couche: true, dort: true, yeux: "neutre", bouche: "ligne", ampl: 0.1})}
				{A(t, LUCAS, {nom: "lucas", pos: P_LUC_HO, lacet: 120, yeux: "triste", bouche: "ligne", regard: "haut"})}
				{m < 0.95 && <Pouf centre={bleu} k={0.45} couleur={BLEU_CLAIR} taille={0.9} dir={V(0, 1, 0)} />}
				{m < 0.95 && <Pouf centre={gris} k={0.45} couleur={GRIS} taille={0.9} dir={V(0, 1, 0)} />}
				{m > 0.85 && <Pouf centre={centre} k={THREE.MathUtils.clamp(0.25 + (d - 1.3) * 0.25, 0.25, 0.6)} couleur={VIOLET} taille={1.4} dir={V(0, 1, 0)} />}
			</>);
		}},
	// 60 — chaque mot que je disais, c'est elle qui le payait (retour au plateau télé)
	{t: 97.21, lieu: "plateau", r: 1.0, cam: () => C(PT(2.0, 9.5, 2.6), PT(2.0, -0.6, 2.6), 44, 1),
		jeu: (t) => (<>
			{A(t, PRESENTATEUR, {nom: "pres", pos: P_PRES, lacet: 0, yeux: "content", bouche: "grand_sourire"})}
			{A(t, LUCAS, {nom: "lucas", pos: P_LUC_TV, lacet: 0, yeux: "content", bouche: "grand_sourire", energie: bla(t, 97.2, 99.4), a: {brasG: [-6, 24]}})}
			<PoufTete pos={P_LUC_TV} lacet={0} t={t} t0={97.5} couleur={VIOLET} taille={0.7} />
			{A(t, PALE, {nom: "clemence", pos: P_CLEM_TV, lacet: 0, yeux: "pleure", bouche: "triste", ampl: 0.3, a: {jambeD: -90, jambeG: -90, brasD: [190, 12]}})}
			<Filet a={P_CLEM_TV.clone().add(V(0, 2.6, 0))} b={bouche(P_LUC_TV, 0)} t={t} couleur={BLEU_CLAIR} />
		</>)},
	// 61 — elle a ouvert les yeux
	{t: 99.49, lieu: "hopital", r: 1.2, cam: (d, k) => glisse(C(TETE_LIT.clone().add(V(-0.5, 3.4, 2.2)), TETE_LIT, 38, 3), C(TETE_LIT.clone().add(V(-0.4, 2.8, 1.7)), TETE_LIT, 36, 3), k),
		jeu: (t) => A(t, PALE, {nom: "clemence", pos: P_CLEM_LIT, lacet: 0, couche: true, dort: t < 99.95, ouverts: true, yeux: "triste", bouche: "ligne", regard: "droite", ampl: 0.1})},
	// 62 — elle m'a tendu la main (par-dessus l'épaule de Lucas)
	{t: 100.43, lieu: "hopital", r: 1.0, cam: () => C(HO(-0.4, 7.6, 6.8), HO(-1.8, -2.2, 3.6), 44, 2),
		jeu: (t, d) => (<>
			{A(t, PALE, {nom: "clemence", pos: P_CLEM_LIT, lacet: 0, couche: true, ouverts: true, yeux: "triste", bouche: "sourire", regard: "droite", ampl: 0.1, a: {brasD: [0, lerp(4, 70, doux(k01(d, 0.1, 0.8)))]}})}
			{A(t, LUCAS, {nom: "lucas", pos: P_LUC_HO, lacet: 120, yeux: "triste", bouche: "ligne"})}
		</>)},
	// 63 — Clémence : « Prends. Ça ne fait pas mal. »
	{t: 101.5, lieu: "hopital", r: 1.2, cam: (d, k) => glisse(C(TETE_LIT.clone().add(V(-1.0, 3.2, 2.0)), TETE_LIT, 36, 4), C(TETE_LIT.clone().add(V(-0.8, 2.6, 1.5)), TETE_LIT, 34, 4), k),
		jeu: (t) => A(t, PALE, {nom: "clemence", pos: P_CLEM_LIT, lacet: 0, couche: true, ouverts: true, yeux: "triste", bouche: "sourire", energie: energie("clemence", t), regard: "droite", ampl: 0.1, a: {brasD: [0, 70]}})},
	// 64 — la main de Lucas qui s'approche
	{t: 103.75, lieu: "hopital", r: 1.0, cam: () => C(HO(0.6, 8.6, 7.0), HO(-1.6, -1.4, 3.6), 44, 2),
		jeu: (t, d) => (<>
			{A(t, PALE, {nom: "clemence", pos: P_CLEM_LIT, lacet: 0, couche: true, ouverts: true, yeux: "triste", bouche: "sourire", regard: "droite", ampl: 0.1, a: {brasD: [0, 70]}})}
			{A(t, LUCAS, {nom: "lucas", pos: P_LUC_HO, lacet: 120, yeux: "neutre", bouche: "ligne", a: {brasD: [lerp(10, 45, doux(k01(d, 0, 0.7))), 0]}})}
		</>)},
	// 65 — demain, je passe à la télé
	{t: 104.45, lieu: "hopital", r: 1.3, cam: (d, k) => glisse(face(P_LUC_HO, 120, 3.0, 0.1, 0, 36, 4), face(P_LUC_HO, 120, 2.3, 0.0, 0, 34, 4), k),
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: P_LUC_HO, lacet: 120, yeux: "neutre", bouche: "ligne", energie: energie("lucas", t), regard: "gauche", ampl: 0.2})},
];

const planA = (t: number) => {
	let i = 0;
	for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_RECIT;
	return {i, k: k01(t, PLANS[i].t, fin), d: t - PLANS[i].t};
};

// ---------------------------------------------------------------- scène
const Decor: React.FC<{lieu: Lieu}> = ({lieu}) => {
	if (lieu === "place") return <Place />;
	if (lieu === "chambre" || lieu === "chambre_nuit") return <Chambre nuit={lieu === "chambre_nuit"} />;
	if (lieu === "classe") return <Classe />;
	if (lieu === "cantine") return <Cantine />;
	if (lieu === "plateau") return <PlateauTele />;
	return <Hopital />;
};
const CENTRES: Record<Lieu, [number, number, number]> = {place: [0, 0, -4], chambre: CHAMBRE, chambre_nuit: CHAMBRE, classe: CLASSE, cantine: CANTINE, plateau: PLATEAU, hopital: HOPITAL};

const Scene: React.FC<{t: number}> = ({t}) => {
	const pret = usePret();
	const tt = Math.min(t, FIN_RECIT - 0.01);
	const {i, k, d} = planA(tt);
	const plan = PLANS[i];
	const brut = plan.cam(d, k, tt), r = plan.r ?? 1.6;
	const cam: Cam = {...brut, pos: brut.cible.clone().add(brut.pos.clone().sub(brut.cible).multiplyScalar(r)), fov: brut.fov + 4};
	const nuit = plan.lieu === "chambre_nuit";
	razActeurs();
	return (
		<>
			<Ciel />
			<Lumieres cible={CENTRES[plan.lieu]} force={nuit ? 0.12 : plan.lieu === "plateau" ? 0.95 : 1} />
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

// ---------------------------------------------------------------- habillage
const EMOTION = 79.4;   // à partir d'ici, sous-titres blancs (passage d'émotion)
const COULEURS_MOTS: Record<string, string> = {bleue: BLEU, bleu: BLEU, bleus: BLEU, rouge: ROUGE, rouges: ROUGE, gris: "#c4c4cc", grise: "#c4c4cc",
	violet: "#b48cff", violets: "#b48cff", rose: "#ffb3c8", pâle: "#ffd0de", marron: "#b07a4c", beige: "#e6d2a8"};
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
	const c = t < EMOTION ? COULEURS_MOTS[norme(m.mot)] : undefined;
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 1180}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 98, lineHeight: 1, color: c ?? "#ffffff",
				WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{m.mot}</div>
		</AbsoluteFill>
	);
};
/** Habillage du journal télévisé. */
const Info: React.FC<{t: number}> = ({t}) => (
	<AbsoluteFill style={{pointerEvents: "none", fontFamily: "Outfit", fontWeight: 900}}>
		<div style={{position: "absolute", top: 90, left: 60, display: "flex", alignItems: "center", gap: 18, background: "rgba(10,10,20,0.7)", padding: "14px 26px", borderRadius: 14, color: "#fff", fontSize: 46}}>
			<div style={{width: 28, height: 28, borderRadius: 14, background: "#ff2b2b", opacity: Math.sin(t * 6) > 0 ? 1 : 0.3}} />EN DIRECT
		</div>
		<div style={{position: "absolute", top: 90, right: 60, background: "#d8283c", padding: "14px 26px", borderRadius: 14, color: "#fff", fontSize: 46}}>INFO 20 H</div>
		<div style={{position: "absolute", top: 1480, left: 0, right: 0, display: "flex"}}>
			<div style={{background: "#d8283c", color: "#fff", fontSize: 54, padding: "18px 28px"}}>FLASH INFO</div>
			<div style={{flex: 1, background: "rgba(255,255,255,0.94)", color: "#1c1b22", fontSize: 50, padding: "20px 28px", whiteSpace: "nowrap", overflow: "hidden"}}>UNE VOIX <span style={{color: "#8a4dff"}}>VIOLETTE</span> À 13 ANS</div>
		</div>
	</AbsoluteFill>
);
const Carton: React.FC<{t: number}> = ({t}) => {
	const {fps} = useVideoConfig();
	if (t < FIN_RECIT) return null;
	const pop = spring({frame: Math.round((t - FIN_RECIT) * fps), fps, config: {damping: 11, stiffness: 200, mass: 0.6}});
	return (
		<AbsoluteFill style={{justifyContent: "center", alignItems: "center", backgroundColor: "rgba(12,10,16,0.72)"}}>
			<div style={{transform: `scale(${interpolate(pop, [0, 1], [0.6, 1])})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 118, lineHeight: 1.12, color: "#ffffff",
				WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textAlign: "center", maxWidth: 960, textShadow: "0 8px 0 rgba(0,0,0,0.4)"}}>
				TU LUI AURAIS <span style={{color: "#b48cff"}}>LÂCHÉ</span> LA MAIN ?
			</div>
			<div style={{position: "absolute", bottom: 330, fontFamily: "Outfit", fontWeight: 900, fontSize: 70, color: "#ffd93b", WebkitTextStroke: "10px #0d0d10", paintOrder: "stroke fill",
				opacity: interpolate(t - FIN_RECIT, [0.5, 0.9], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}}>A : OUI · B : NON</div>
		</AbsoluteFill>
	);
};

const POPS = [0.6, 1.2, 8.43, 11.74, 18.4, 21.7, 22.1, 24.21, 27.14, 27.2, 31.21, 34.61, 38.65, 38.96, 39.28, 45.45, 49.05, 57.5, 58.2, 58.9, 71.2, 97.5];
/** Musique coupée sur le retournement, puis reprise basse. */
const volumeMusique = (f: number) => {
	const t = f / 30;
	if (t >= 93.05 && t < 94.6) return 0;
	if (t >= 94.6) return interpolate(t, [94.6, 96.0], [0, 0.8], {extrapolateRight: "clamp"});
	return 1;
};

export const CouleurP2: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = f / fps;
	const {i, d} = planA(Math.min(t, FIN_RECIT - 0.01));
	const filtre = t < FIN_RECIT ? PLANS[i].filtre : undefined;
	const rouge = filtre === "colere" ? Math.min(0.5, 0.25 + d * 0.12) : 0;
	return (
		<AbsoluteFill style={{backgroundColor: "#8fd0fb"}}>
			<AbsoluteFill style={{filter: filtre === "tele" ? "grayscale(1) contrast(1.15) brightness(1.05)" : t >= FIN_RECIT ? "blur(6px)" : "none"}}>
				<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
					<Scene t={t} />
				</ThreeCanvas>
			</AbsoluteFill>
			{filtre === "tele" && <Tele />}
			{filtre === "info" && <Info t={t} />}
			{rouge > 0 && <AbsoluteFill style={{background: `radial-gradient(ellipse at center, rgba(255,40,20,0) 35%, rgba(255,30,10,${rouge}) 100%)`, mixBlendMode: "multiply"}} />}
			<SousTitres f={f} />
			<Carton t={t} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			<Audio src={staticFile(`ep/${SLUG}/musique.mp3`)} volume={volumeMusique} />
			{POPS.map((p, j) => <Sequence key={j} from={Math.round(p * fps)} durationInFrames={20}><Audio src={staticFile("sfx/pop.wav")} volume={j === 2 ? 0.6 : 0.35} /></Sequence>)}
			<Sequence from={Math.round(14.6 * fps)} durationInFrames={30}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.4} /></Sequence>
			<Sequence from={Math.round(93.2 * fps)} durationInFrames={30}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.5} /></Sequence>
		</AbsoluteFill>
	);
};

export const N_APERCUS_C2 = PLANS.length;
export const ApercuC2: React.FC = () => {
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
			{filtre === "info" && <Info t={t} />}
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 70, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{j}</div>
		</AbsoluteFill>
	);
};
