// « Dans ce monde, un jour par an, ton ombre vit ta vie à ta place » — partie 2 (26/11/2026).
// Voix : episodes/b09b-ombre-jour-p2. Reprend le salon, l'ombre vivante et les objets d'OmbreP1.
// Ajouts : l'ombre qui prend les couleurs de Clémence (`Change`), Clémence qui se décolle du sol (`Releve`),
// l'ombre portée dessinée au sol sous le lampadaire (`OmbrePortee`), le lampadaire qu'on allume.
import React from "react";
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {DepthOfField, EffectComposer, N8AO, SMAA, Vignette} from "@react-three/postprocessing";
import * as THREE from "three";
import {Tenue, mat, usePret} from "./Perso";
import {Ciel, Lumieres} from "./Ville";
import {Plaque, affiche} from "./Lieux";
import {toile} from "./Textures";
import {CLEMENCE, LUCAS} from "./FicheT3";
import {A, Cam, Camera, C, bla, dir, face, glisse, marche, razActeurs, secousse, tete} from "./CouleurP1";
import {ASSIS, Brocolis, Bulle, Cartes, Coeur, MAMAN, Mur, Ombre, P_MAMAN, P_PAPA, PAPA, S3, SA, SALON, Salon, Sol, TETE_SOL, Telephone, gauche} from "./OmbreP1";
import props from "../../episodes/b09b-ombre-jour-p2/props.json";
import bouches from "../../episodes/b09b-ombre-jour-p2/bouche.json";

const SLUG = "b09b-ombre-jour-p2";
const FIN_RECIT = 85.0;
export const DUREE_O2 = FIN_RECIT + 3.0;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const k01 = (t: number, a: number, b: number) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
const doux = (x: number) => x * x * (3 - 2 * x);
const lerp = THREE.MathUtils.lerp;
const rad = THREE.MathUtils.degToRad;
const TC = 0.8;   // taille de Clémence

const bouchesVoix = bouches as unknown as Record<string, string>;
const energie = (qui: "lucas" | "ombre", t: number) => {
	const s = bouchesVoix[qui];
	const i = Math.floor(t * 30);
	return i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0;
};
type Jeu = Partial<Parameters<typeof A>[2]>;

/** L'ombre qui prend les couleurs de Clémence (k de 0 à 1 ; à rebours pour redevenir ombre) : écrasement latéral et éclat. */
const Change = (t: number, pos: THREE.Vector3, lacet: number, k: number, p: Jeu = {}) => {
	const sx = k < 0.5 ? 1 - k * 2 : (k - 0.5) * 2;
	return (<>
		<group position={pos.toArray()} scale={[Math.max(0.03, sx), 1, 1]}>
			{A(t, CLEMENCE, {nom: "fa", pos: V(0, 0, 0), lacet, silhouette: k < 0.5, ...p})}
		</group>
		{k > 0.2 && k < 0.95 && <Eclat pos={tete(pos, TC)} k={(k - 0.2) / 0.75} />}
	</>);
};
const Eclat: React.FC<{pos: THREE.Vector3; k: number}> = ({pos, k}) => (
	<group position={pos.toArray()}>
		{Array.from({length: 10}, (_, i) => {const a = (i / 10) * Math.PI * 2, r = 0.6 + k * 2.4;
			return <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r * 0.9 - 1, 0.4]} scale={0.22 * (1 - k)}><octahedronGeometry args={[1, 0]} />
				<meshBasicMaterial color={["#ff8fb1", "#fff08a", "#ffffff"][i % 3]} toneMapped={false} /></mesh>;})}
	</group>
);
/** La vraie Clémence se décolle du sol : l'aplat rétrécit, la vraie se relève (k de 0 à 1). */
const Releve = (t: number, pos: THREE.Vector3, k: number) => {
	const e = doux(k);
	return (<>
		{e < 0.6 && <group position={[pos.x, 0, pos.z]} scale={[1, 1, Math.max(0.05, 1 - e * 1.6)]}>{Sol(t, CLEMENCE, V(0, 0, 0), 0, {nom: "re", yeux: "choque", bouche: "grand_o", ouverts: true})}</group>}
		{e > 0.25 && <group position={pos.toArray()} scale={[1, Math.max(0.03, (e - 0.25) / 0.75), 1]}>{A(t, CLEMENCE, {nom: "re", pos: V(0, 0, 0), lacet: 0, yeux: "surpris", bouche: "o", ouverts: true})}</group>}
		{e > 0.1 && e < 0.95 && <mesh position={[pos.x, 0.05, pos.z]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.2 + e * 1.5, 1.45 + e * 1.5, 32]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.8 * (1 - e)} toneMapped={false} /></mesh>}
	</>);
};

// ---------------------------------------------------------------- textures
const ombreTex = (yeux: boolean) => toile(`ombre-portee-${yeux}`, 256, 512, (g) => {
	g.fillStyle = "#000000";
	g.beginPath(); g.roundRect(78, 20, 100, 96, 26); g.fill();          // tête
	g.fillRect(70, 118, 116, 170);                                        // corps
	g.beginPath(); g.roundRect(30, 122, 38, 150, 14); g.fill();           // bras
	g.beginPath(); g.roundRect(188, 122, 38, 150, 14); g.fill();
	g.fillRect(72, 290, 52, 200); g.fillRect(132, 290, 52, 200);          // jambes
	g.fillRect(64, 18, 30, 40); g.fillRect(162, 18, 30, 40);              // couettes
	if (yeux) {g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(108, 64, 9, 14, 0, 0, 7); g.ellipse(148, 64, 9, 14, 0, 0, 7); g.fill();}
});
/** Ombre portée au sol : les pieds en `pieds`, la tête vers `vers` (direction sur le sol). */
const OmbrePortee: React.FC<{pieds: THREE.Vector3; vers: THREE.Vector3; long?: number; opacite?: number; yeux?: boolean}> = ({pieds, vers, long = 4.4, opacite = 0.85, yeux = false}) => {
	const d = vers.clone().setY(0).normalize();
	const c = pieds.clone().add(d.clone().multiplyScalar(long / 2));
	return (
		<group position={[c.x, 0.05, c.z]} rotation={[0, Math.atan2(d.x, d.z), 0]}>
			<mesh rotation={[-Math.PI / 2, 0, Math.PI]}><planeGeometry args={[long / 2, long]} />
				<meshBasicMaterial map={ombreTex(yeux)} transparent opacity={opacite} depthWrite={false} toneMapped={false} /></mesh>
		</group>
	);
};
const dessin = toile("dessin-clemence", 420, 320, (g) => {
	g.fillStyle = "#fffdf6"; g.fillRect(0, 0, 420, 320);
	g.lineWidth = 9; g.lineCap = "round";
	g.strokeStyle = "#f2b81b"; g.beginPath(); g.arc(340, 70, 34, 0, 7); g.stroke();
	for (let i = 0; i < 8; i++) {const a = i * Math.PI / 4; g.beginPath(); g.moveTo(340 + Math.cos(a) * 48, 70 + Math.sin(a) * 48); g.lineTo(340 + Math.cos(a) * 66, 70 + Math.sin(a) * 66); g.stroke();}
	g.strokeStyle = "#e8343a"; g.strokeRect(70, 150, 150, 120); g.beginPath(); g.moveTo(60, 155); g.lineTo(145, 80); g.lineTo(230, 155); g.stroke();
	g.strokeStyle = "#2f7fe0"; g.beginPath(); g.arc(300, 200, 22, 0, 7); g.moveTo(300, 222); g.lineTo(300, 280); g.moveTo(270, 245); g.lineTo(330, 245); g.stroke();
	g.strokeStyle = "#36b34a"; g.beginPath(); g.moveTo(0, 300); for (let x = 0; x <= 420; x += 30) g.lineTo(x, 292 + (x % 60 ? 8 : -8)); g.stroke();
});
const carteTex = affiche(["+4"], "#1c1b22", "#ffd23a", 220, 320);
const Carte: React.FC<{pos: THREE.Vector3; rot?: number}> = ({pos, rot = 0}) =>
	<Plaque pos={pos.toArray() as [number, number, number]} rot={[0, rot, 0]} l={0.62} h={0.9} tex={carteTex} cle="carte-p4" ep={0.03} emis={0.3} />;
const Bocal: React.FC<{pos: THREE.Vector3}> = ({pos}) => (
	<group position={pos.toArray()}>
		<mesh><cylinderGeometry args={[0.42, 0.42, 0.9, 20, 1, true]} /><meshStandardMaterial color="#dff3ff" transparent opacity={0.45} roughness={0.1} side={THREE.DoubleSide} /></mesh>
		<mesh position={[0, 0.5, 0]} material={mat("#e8343a", 0.5)}><cylinderGeometry args={[0.46, 0.46, 0.14, 20]} /></mesh>
		{Array.from({length: 9}, (_, i) => <mesh key={i} position={[Math.cos(i * 2.1) * 0.22, -0.32 + (i % 3) * 0.2, Math.sin(i * 2.1) * 0.22]} scale={0.13}>
			<sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={["#ff6b8a", "#ffd23a", "#7fdc6a", "#6ab8ff"][i % 4]} roughness={0.3} /></mesh>)}
	</group>
);

// ---------------------------------------------------------------- repères
type Lieu = "salon" | "salon_nuit";
type Plan = {t: number; lieu: Lieu; cam: (d: number, k: number, t: number) => Cam; jeu: (t: number, d: number, k: number) => React.ReactNode; r?: number; heure?: string; lampe?: boolean};
// le début : Lucas au milieu, la vraie à plat à gauche, l'ombre debout à droite (comme la fin de la partie 1)
const P_LU = SA(0, 1.6), P_SOL = SA(-3.6, 6.6), P_OM = SA(3.6, 2.6);
const P_REL = SA(-3.6, 4.4);   // la vraie, relevée
// les deux Clémence côte à côte
const D1 = SA(-1.7, 3.0), D2 = SA(1.7, 3.0);
// au lampadaire (lampe en SA(-9, 1)) : la vraie à gauche, la fausse à droite
const LAMPE = SA(-9, 1);
const VRAIE = SA(-10.4, 4.8), FAUSSE = SA(-6.6, 4.8);
const VERS = VRAIE.clone().sub(LAMPE);
const P_LU_LAMPE = SA(-7.6, -1.2);
// table : deux places
const T1 = SA(5.6, -4.4), T2 = SA(8.4, -4.4);
const ASSIETTE = (p: THREE.Vector3) => p.clone().add(V(0, 2.78, 1.8));
const DEUX = (t: number, a: THREE.Vector3, b: THREE.Vector3, la: number, lb: number, p: Jeu, q: Jeu = p) => (<>
	{A(t, CLEMENCE, {nom: "d1", pos: a, lacet: la, ...p})}
	{A(t, CLEMENCE, {nom: "d2", pos: b, lacet: lb, ...q})}
</>);
const debout = (t: number) => DEUX(t, D1, D2, 8, -8, {yeux: "content", bouche: "sourire"});
const CARTE_LEVEE = (p: THREE.Vector3, cote: number) => tete(p, TC).add(V(-1.05 * cote, 1.5, 0.3));
const MAIN_LEVEE: {brasD: [number, number]} = {brasD: [165, 8]};

const PLANS: Plan[] = [
	// 0 — à minuit, l'ombre de ma sœur m'a demandé de choisir (reprise de la fin de la partie 1)
	{t: 0, lieu: "salon_nuit", heure: "00:05", r: 1, cam: (d, k) => glisse(C(S3(0, 12.0, 23.0), S3(0, 2.0, 3.4), 46, 1), C(S3(0, 11.2, 21.6), S3(0, 2.2, 3.4), 44, 1), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: P_LU, lacet: 0, yeux: "peur", bouche: "ligne"})}
			{Sol(t, CLEMENCE, P_SOL, 0, {nom: "cl", yeux: "pleure", bouche: "triste", ouverts: true, a: {brasD: [0, 25], brasG: [0, 25]}})}
			{Ombre(t, CLEMENCE, P_OM, -15, {nom: "om", bouche: "sourire"})}
		</>)},
	// 1 — la parfaite (l'ombre)
	{t: 2.54, lieu: "salon_nuit", heure: "00:05", r: 1.3, cam: (d, k) => glisse(face(P_OM, -15, 3.2, 0.3, 0, 38, 3, TC), face(P_OM, -15, 2.6, 0.2, 0, 36, 3, TC), k),
		jeu: (t) => Ombre(t, CLEMENCE, P_OM, -15, {nom: "om", bouche: "grand_sourire"})},
	// 2 — ou la vraie (à plat)
	{t: 3.25, lieu: "salon_nuit", heure: "00:05", r: 1, cam: (d, k) => {const h = TETE_SOL(P_SOL); return glisse(C(h.clone().add(V(0, 7.0, 3.0)), h.clone().add(V(0, 0, 1.5)), 42, 1), C(h.clone().add(V(0, 6.2, 2.7)), h.clone().add(V(0, 0, 1.4)), 40, 1), k);},
		jeu: (t) => Sol(t, CLEMENCE, P_SOL, 0, {nom: "cl", yeux: "pleure", bouche: "triste", ouverts: true, a: {brasD: [0, 25], brasG: [0, 25]}})},
	// 3 — j'ai dit : la vraie. Sans réfléchir.
	{t: 3.99, lieu: "salon_nuit", heure: "00:05", r: 1.3, cam: (d, k) => glisse(face(P_LU, 0, 3.6, 0.3, 0.4, 40, 3), face(P_LU, 0, 3.0, 0.3, 0.3, 38, 3), k),
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: P_LU, lacet: 0, yeux: "determine", bouche: "ferme", energie: energie("lucas", t)})},
	// 4 — Papa et Maman, eux, regardaient leurs pieds
	{t: 6.32, lieu: "salon_nuit", heure: "00:05", r: 1, cam: (d, k) => glisse(C(S3(-4, 5.6, 7.4), S3(-4, 3.2, -6.3), 44, 2), C(S3(-4, 5.2, 6.4), S3(-4, 3.3, -6.3), 42, 2), k),
		jeu: (t) => (<>
			{A(t, MAMAN, {nom: "maman", pos: P_MAMAN, lacet: 0, yeux: "gene", bouche: "vague", regard: "bas", a: {...ASSIS, cou: [22, 0, 0]}})}
			{A(t, PAPA, {nom: "papa", pos: P_PAPA, lacet: 0, yeux: "gene", bouche: "ligne", regard: "bas", a: {...ASSIS, cou: [22, 0, 0]}})}
		</>)},
	// 5 — « D'accord. »
	{t: 8.49, lieu: "salon_nuit", heure: "00:06", r: 1.3, cam: (d, k) => glisse(face(P_OM, -15, 3.0, 0.2, 0, 38, 3, TC), face(P_OM, -15, 2.6, 0.2, 0, 36, 3, TC), k),
		jeu: (t) => Ombre(t, CLEMENCE, P_OM, -15, {nom: "om", energie: energie("ombre", t)})},
	// 6 — « Alors trouve-la. »
	{t: 9.91, lieu: "salon_nuit", heure: "00:06", r: 1.3, cam: (d, k) => glisse(face(P_OM, -15, 3.0, 0.1, 0, 34, 4, TC), face(P_OM, -15, 2.6, 0.1, 0, 32, 4, TC), k),
		jeu: (t) => Ombre(t, CLEMENCE, P_OM, -15, {nom: "om", energie: energie("ombre", t), ampl: 0.4})},
	// 7 — et la vraie Clémence s'est décollée du carrelage
	{t: 11.34, lieu: "salon_nuit", heure: "00:06", r: 1, cam: (d, k) => glisse(C(S3(-3.6, 8.6, 15.6), S3(-3.6, 1.6, 4.6), 44, 1), C(S3(-3.6, 7.8, 14.4), S3(-3.6, 2.0, 4.6), 42, 1), k),
		jeu: (t, d) => Releve(t, P_REL, k01(d, 0.1, 1.3))},
	// 8 — l'ombre a pris ses couleurs
	{t: 13.33, lieu: "salon_nuit", heure: "00:06", r: 1, cam: (d, k) => glisse(C(S3(3.6, 5.0, 12.4), S3(3.6, 2.4, 2.6), 42, 1), C(S3(3.6, 4.8, 11.4), S3(3.6, 2.5, 2.6), 40, 1), k),
		jeu: (t, d) => Change(t, P_OM, -10, k01(d, 0.1, 1.0), {yeux: "content", bouche: "sourire"})},
	// 9 — ses habits
	{t: 14.5, lieu: "salon_nuit", heure: "00:06", r: 1, cam: (d, k) => glisse(C(P_OM.clone().add(V(0.6, 1.8, 4.6)), P_OM.clone().add(V(0, 1.6, 0)), 40, 2), C(P_OM.clone().add(V(0.4, 2.2, 4.0)), P_OM.clone().add(V(0, 2.0, 0)), 38, 2), k),
		jeu: (t) => A(t, CLEMENCE, {nom: "fa", pos: P_OM, lacet: -10, yeux: "content", bouche: "sourire", a: {brasD: [10, 20], brasG: [10, 20]}})},
	// 10 — ses cheveux
	{t: 15.24, lieu: "salon_nuit", heure: "00:06", r: 1.3, cam: (d, k) => glisse(face(P_OM, 20, 2.8, 1.0, 0, 36, 3, TC), face(P_OM, 20, 2.4, 0.8, 0, 34, 3, TC), k),
		jeu: (t) => A(t, CLEMENCE, {nom: "fa", pos: P_OM, lacet: -10, yeux: "content", bouche: "sourire", a: {cou: [0, 12, 0]}})},
	// 11 — son sourire
	{t: 15.98, lieu: "salon_nuit", heure: "00:06", r: 1.3, cam: (d, k) => glisse(face(P_OM, -10, 2.2, 0.1, 0, 34, 4, TC), face(P_OM, -10, 1.8, 0.1, 0, 32, 4, TC), k),
		jeu: (t) => A(t, CLEMENCE, {nom: "fa", pos: P_OM, lacet: -10, yeux: "content", bouche: "grand_sourire"})},
	// 12 — devant moi, il y avait deux Clémence
	{t: 16.93, lieu: "salon_nuit", heure: "00:06", r: 1, cam: (d, k) => glisse(C(S3(-1.6, 7.6, 17.4), S3(0.6, 2.6, 3.6), 44, 1), C(S3(-1.4, 7.2, 16.4), S3(0.6, 2.6, 3.6), 42, 1), k),
		jeu: (t) => (<>{debout(t)}{A(t, LUCAS, {nom: "lucas", pos: SA(4.4, 8.0), lacet: 230, yeux: "choque", bouche: "grand_o", ouverts: true})}</>)},
	// 13 — pareilles
	{t: 18.57, lieu: "salon_nuit", heure: "00:06", r: 1, cam: (d, k) => glisse(C(S3(0, 4.8, 15.0), S3(0, 3.4, 3.0), 38, 2), C(S3(0, 4.6, 14.0), S3(0, 3.5, 3.0), 36, 2), k),
		jeu: (t) => DEUX(t, D1, D2, 8, -8, {yeux: "content", bouche: "grand_sourire", a: {cou: [0, Math.sin(t * 3) * 10, 0]}})},
	// 14 — j'avais jusqu'à minuit et quart
	{t: 19.71, lieu: "salon_nuit", heure: "00:06", r: 1, cam: (d, k) => glisse(C(S3(0, 7.8, -2.4), S3(0, 7.8, -9.9), 40, 0), C(S3(0, 7.8, -3.4), S3(0, 7.8, -9.9), 40, 0), k),
		jeu: () => null},
	// 15 — si je me trompais
	{t: 21.04, lieu: "salon_nuit", heure: "00:06", r: 1.3, cam: (d, k) => glisse(face(P_LU, 0, 3.6, 0.3, 0, 40, 3), face(P_LU, 0, 3.0, 0.3, 0, 38, 3), k),
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: P_LU, lacet: 0, yeux: "peur", bouche: "dents", ouverts: true, ampl: 1.6})},
	// 16 — pour toujours
	{t: 22.73, lieu: "salon_nuit", heure: "00:07", r: 1, cam: (d, k) => glisse(C(S3(0, 4.2, 14.4), S3(0, 3.6, 3.0), 36, 3), C(S3(0, 4.1, 13.0), S3(0, 3.6, 3.0), 33, 3), k),
		jeu: (t) => DEUX(t, D1, D2, 8, -8, {yeux: "malin", bouche: "malin"})},
	// 17 — premier test : les brocolis
	{t: 23.89, lieu: "salon_nuit", heure: "00:07", r: 1, cam: (d, k) => glisse(C(S3(7, 7.0, 8.4), S3(7, 2.8, -3.0), 44, 1), C(S3(7, 6.4, 7.4), S3(7, 3.0, -3.0), 42, 1), k),
		jeu: (t) => (<>
			{DEUX(t, T1, T2, 0, 0, {yeux: "neutre", bouche: "ferme"})}
			<Brocolis pos={ASSIETTE(T1)} n={4} /><Brocolis pos={ASSIETTE(T2)} n={4} />
			{A(t, LUCAS, {nom: "lucas", pos: SA(11.6, 0.4), lacet: -125, yeux: "determine", bouche: "ferme"})}
		</>)},
	// 18 — la même grimace
	{t: 25.4, lieu: "salon_nuit", heure: "00:07", r: 1, cam: (d, k) => glisse(C(S3(7, 5.6, 7.4), S3(7, 3.6, -4.4), 38, 2), C(S3(7, 5.4, 6.4), S3(7, 3.7, -4.4), 36, 2), k),
		jeu: (t) => (<>
			{DEUX(t, T1, T2, 0, 0, {yeux: "choque", bouche: "dents", ouverts: true, a: {buste: [-12, 0], cou: [-10, 0, 0]}})}
			<Brocolis pos={ASSIETTE(T1)} n={4} /><Brocolis pos={ASSIETTE(T2)} n={4} />
		</>)},
	// 19 — exactement la même
	{t: 26.63, lieu: "salon_nuit", heure: "00:07", r: 1, cam: (d, k) => glisse(C(S3(7, 4.6, 6.0), S3(7, 3.9, -4.4), 34, 3), C(S3(7, 4.6, 5.0), S3(7, 3.9, -4.4), 32, 3), k),
		jeu: (t) => DEUX(t, T1, T2, 0, 0, {yeux: "colere", bouche: "dents", ouverts: true, a: {cou: [0, Math.sin(t * 9) * 8, 0]}})},
	// 20 — deuxième test : une partie de Uno
	{t: 27.93, lieu: "salon_nuit", heure: "00:08", r: 1, cam: (d, k) => glisse(C(S3(4.2, 7.2, 6.6), S3(7, 2.8, -2.6), 44, 1), C(S3(4.6, 6.8, 5.8), S3(7, 3.0, -2.6), 42, 1), k),
		jeu: (t) => (<>
			{DEUX(t, T1, T2, 0, 0, {yeux: "malin", bouche: "ferme"})}
			<Cartes pos={SA(6.4, -2.0, 2.62)} /><Cartes pos={SA(8.0, -2.4, 2.62)} />
			{A(t, LUCAS, {nom: "lucas", pos: SA(11.6, 0.4), lacet: -125, yeux: "determine", bouche: "ferme"})}
		</>)},
	// 21 — elles ont triché toutes les deux
	{t: 29.74, lieu: "salon_nuit", heure: "00:08", r: 1, cam: (d, k) => glisse(C(S3(7, 6.0, 6.4), S3(7, 4.4, -4.4), 42, 1), C(S3(7, 5.8, 5.6), S3(7, 4.6, -4.4), 40, 1), k),
		jeu: (t, d) => {const l = d > 0.3; return (<>
			{DEUX(t, T1, T2, 0, 0, {yeux: "malin", bouche: l ? "grand_sourire" : "malin", a: l ? MAIN_LEVEE : {}})}
			{l && <><Carte pos={CARTE_LEVEE(T1, -1)} /><Carte pos={CARTE_LEVEE(T2, -1)} /></>}
			<Cartes pos={SA(6.4, -2.0, 2.62)} /><Cartes pos={SA(8.0, -2.4, 2.62)} />
		</>);}},
	// 22 — la même carte cachée dans la manche
	{t: 30.87, lieu: "salon_nuit", heure: "00:08", r: 1, cam: (d, k) => {const m = CARTE_LEVEE(T1, -1).lerp(CARTE_LEVEE(T2, -1), 0.5); return glisse(C(m.clone().add(V(0, 0.4, 9.4)), m.clone().add(V(0, -1.2, 0)), 38, 2), C(m.clone().add(V(0, 0.3, 8.4)), m.clone().add(V(0, -1.1, 0)), 36, 2), k);},
		jeu: (t) => (<>
			{DEUX(t, T1, T2, 0, 0, {yeux: "malin", bouche: "grand_sourire", a: MAIN_LEVEE})}
			<Carte pos={CARTE_LEVEE(T1, -1)} /><Carte pos={CARTE_LEVEE(T2, -1)} />
		</>)},
	// 23 — troisième test : j'ai dit que leur dessin était moche
	{t: 32.74, lieu: "salon_nuit", heure: "00:09", r: 1.3, cam: (d, k) => glisse(face(SA(0, 1.5), 0, 6.0, -0.6, 0.6, 42, 3, 1, 1.2), face(SA(0, 1.5), 0, 5.2, -0.6, 0.5, 40, 3, 1, 1.2), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: SA(0, 1.5), lacet: 0, yeux: "malin", bouche: "malin", energie: energie("lucas", t), a: {brasD: [70, 0], brasG: [70, 0]}})}
			<Plaque pos={SA(0, 3.9, 3.3).toArray() as [number, number, number]} rot={[-8, 0, 0]} l={2.3} h={1.75} tex={dessin} cle="dessin-clemence" ep={0.02} emis={0.25} />
		</>)},
	// 24 — elles m'ont pincé
	{t: 34.89, lieu: "salon_nuit", heure: "00:09", r: 1, cam: (d, k) => glisse(C(S3(0, 6.4, 16.4), S3(0, 3.0, 1.5), 42, 1), C(S3(0, 6.0, 15.2), S3(0, 3.2, 1.5), 40, 1), k),
		jeu: (t, d) => {const p = d > 0.15; return (<>
			{A(t, LUCAS, {nom: "lucas", pos: SA(0, 1.5), lacet: 0, yeux: p ? "pleure" : "malin", bouche: p ? "dents" : "malin", ouverts: true, ampl: p ? 1.8 : 1})}
			{A(t, CLEMENCE, {nom: "d1", pos: SA(-2.2, 1.6), lacet: 75, yeux: "colere", bouche: "colere", a: {brasD: [80, 0], brasG: [80, 0]}})}
			{A(t, CLEMENCE, {nom: "d2", pos: SA(2.2, 1.6), lacet: -75, yeux: "colere", bouche: "colere", a: {brasD: [80, 0], brasG: [80, 0]}})}
			<Bulle pos={tete(SA(0, 1.5)).add(V(-1.4, 1.2, 0.4))} t={t} t0={35.06} texte="AÏE !" rot={0} couleur="#ffe36b" />
			<Bulle pos={tete(SA(0, 1.5)).add(V(1.4, 1.9, 0.4))} t={t} t0={36.5} texte="AÏE !" rot={0} couleur="#9fe0ff" />
		</>);}},
	// 25 — j'ai eu deux bleus. Pareils.
	{t: 37.6, lieu: "salon_nuit", heure: "00:09", r: 1.3, cam: (d, k) => glisse(face(SA(0, 1.5), 0, 3.2, 0.2, 0, 38, 3), face(SA(0, 1.5), 0, 2.7, 0.2, 0, 36, 3), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: SA(0, 1.5), lacet: 0, yeux: "triste", bouche: "vague"})}
			{[-1, 1].map((s) => <mesh key={s} position={tete(SA(0, 1.5)).add(V(0.5 * s, -0.28, 0.69)).toArray()}><circleGeometry args={[0.2, 20]} /><meshBasicMaterial color="#7b4fb8" transparent opacity={0.8} /></mesh>)}
		</>)},
	// 26 — l'ombre avait passé toute la journée à la regarder (souvenir, en plein jour)
	{t: 39.49, lieu: "salon", heure: "15:20", r: 1, cam: (d, k) => glisse(C(S3(1.4, 9.0, 12.8), S3(0.8, 1.4, 3.2), 46, 1), C(S3(1.4, 8.4, 11.8), S3(0.8, 1.6, 3.2), 44, 1), k),
		jeu: (t) => (<>
			{Sol(t, CLEMENCE, SA(-0.6, 6.2), 0, {nom: "cl", yeux: "triste", bouche: "ligne", a: {brasD: [0, 20], brasG: [0, 20]}})}
			{Ombre(t, CLEMENCE, SA(2.4, 2.2), -40, {nom: "om", regard: "bas", a: {cou: [20, 0, 0], buste: [14, 0]}})}
		</>)},
	// 27 — elle savait tout
	{t: 41.42, lieu: "salon", heure: "15:20", r: 1.3, cam: (d, k) => glisse(face(SA(2.4, 2.2), -40, 2.8, 0.2, 0, 36, 3, TC), face(SA(2.4, 2.2), -40, 2.3, 0.2, 0, 34, 3, TC), k),
		jeu: (t) => Ombre(t, CLEMENCE, SA(2.4, 2.2), -40, {nom: "om", regard: "bas"})},
	// 28 — même où elle cache ses bonbons
	{t: 42.48, lieu: "salon", heure: "15:21", r: 1, cam: (d, k) => glisse(C(S3(-4.6, 5.0, 3.6), S3(-7.0, 2.6, -5.0), 42, 2), C(S3(-4.8, 4.8, 2.8), S3(-7.0, 2.7, -5.0), 40, 2), k),
		jeu: (t, d) => (<>
			{Ombre(t, CLEMENCE, SA(-5.8, -3.6), 20, {nom: "om", a: {brasD: [lerp(20, 70, k01(d, 0, 0.5)), 0]}})}
			<Bocal pos={SA(-7.75, -6.0, lerp(2.0, 2.9, k01(d, 0.1, 0.6)))} />
		</>)},
	// 29 — sur le canapé, Papa et Maman s'étaient endormis devant la vidéo des brocolis
	{t: 43.89, lieu: "salon_nuit", heure: "00:09", r: 1, cam: (d, k) => glisse(C(S3(-4, 5.4, 7.6), S3(-4, 3.0, -6.3), 44, 2), C(S3(-4, 5.0, 6.6), S3(-4, 3.1, -6.3), 42, 2), k),
		jeu: (t) => (<>
			{A(t, MAMAN, {nom: "maman", pos: P_MAMAN, lacet: 15, dort: true, bouche: "vague", a: {...ASSIS, cou: [10, 0, 22]}})}
			{A(t, PAPA, {nom: "papa", pos: P_PAPA, lacet: -15, dort: true, bouche: "o", a: {...ASSIS, cou: [-14, 0, -10]}})}
			<Telephone pos={SA(-2.4, -4.9, 3.2)} rot={[-70, 0, 0]} mode="video" s={1.1} />
		</>)},
	// 30 — minuit dix
	{t: 47.07, lieu: "salon_nuit", heure: "00:10", r: 1, cam: (d) => {const c = C(S3(0, 7.8, -2.0), S3(0, 7.8, -9.9), 40, 0); c.pos.add(secousse(d, d < 0.35 ? 0.08 : 0)); return c;},
		jeu: () => null},
	// 31 — et là, je me suis rappelé un truc
	{t: 48.25, lieu: "salon_nuit", heure: "00:10", r: 1.3, cam: (d, k) => glisse(face(P_LU, 0, 3.4, 0.3, 0, 40, 3), face(P_LU, 0, 2.8, 0.3, 0, 38, 3), k),
		jeu: (t, d) => A(t, LUCAS, {nom: "lucas", pos: P_LU, lacet: 0, yeux: d > 0.4 ? "surpris" : "blase", bouche: d > 0.4 ? "o" : "ligne", ouverts: true, regard: "haut"})},
	// 32 — toute la journée, l'ombre avait évité les lampes (souvenir : elle tourne autour de la flaque de lumière)
	{t: 49.74, lieu: "salon", heure: "16:40", lampe: true, r: 1, cam: (d, k) => glisse(C(S3(-7.4, 10.4, 12.6), S3(-8.8, 1.2, 1.4), 50, 1), C(S3(-7.4, 9.8, 12.0), S3(-8.8, 1.4, 1.4), 48, 1), k),
		jeu: (t, d) => {const a = rad(lerp(-70, 50, k01(d, 0, 2.2))), p = SA(-9 + Math.sin(a) * 3.8, 1 + Math.cos(a) * 3.8);
			return Ombre(t, CLEMENCE, p, THREE.MathUtils.radToDeg(a) + 90, {nom: "om", a: marche(t, 18)});}},
	// 33 — j'ai allumé le grand lampadaire du salon
	{t: 51.99, lieu: "salon_nuit", heure: "00:11", r: 1, cam: (d, k) => glisse(C(S3(-8.0, 8.6, 19.4), S3(-8.2, 2.8, 2.8), 46, 1), C(S3(-8.0, 8.2, 18.2), S3(-8.2, 3.0, 2.8), 44, 1), k),
		jeu: (t, d) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: P_LU_LAMPE, lacet: -70, yeux: "determine", bouche: "ferme", a: {brasD: [lerp(10, 95, k01(d, 0, 0.5)), 0]}})}
			{A(t, CLEMENCE, {nom: "d1", pos: VRAIE, lacet: 15, yeux: "neutre", bouche: "ferme"})}
			{A(t, CLEMENCE, {nom: "d2", pos: FAUSSE, lacet: -15, yeux: d > 0.65 ? "peur" : "neutre", bouche: d > 0.65 ? "dents" : "ferme", ouverts: d > 0.65})}
			{d > 0.63 && <OmbrePortee pieds={VRAIE} vers={VERS} opacite={0.85 * k01(d, 0.63, 0.8)} />}
		</>)},
	// 34 — une des deux Clémence avait une ombre par terre
	{t: 54.02, lieu: "salon_nuit", heure: "00:11", lampe: true, r: 1, cam: (d, k) => glisse(C(S3(-10.0, 11.6, 19.4), S3(-10.0, 0.6, 5.6), 46, 1), C(S3(-10.0, 10.8, 18.0), S3(-10.0, 0.8, 5.8), 44, 1), k),
		jeu: (t) => (<>
			{A(t, CLEMENCE, {nom: "d1", pos: VRAIE, lacet: 15, yeux: "surpris", bouche: "o", ouverts: true})}
			{A(t, CLEMENCE, {nom: "d2", pos: FAUSSE, lacet: -15, yeux: "peur", bouche: "dents", ouverts: true})}
			<OmbrePortee pieds={VRAIE} vers={VERS} />
			{A(t, LUCAS, {nom: "lucas", pos: P_LU_LAMPE, lacet: -40, yeux: "surpris", bouche: "o", ouverts: true})}
		</>)},
	// 35 — l'autre, rien
	{t: 55.88, lieu: "salon_nuit", heure: "00:11", lampe: true, r: 1, cam: (d, k) => glisse(C(FAUSSE.clone().add(V(1.2, 5.2, 9.6)), FAUSSE.clone().add(V(0, 1.8, 0.8)), 40, 1), C(FAUSSE.clone().add(V(1.0, 4.8, 8.6)), FAUSSE.clone().add(V(0, 1.9, 0.8)), 38, 1), k),
		jeu: (t) => A(t, CLEMENCE, {nom: "d2", pos: FAUSSE, lacet: -15, yeux: "peur", bouche: "dents", ouverts: true, regard: "bas", a: {cou: [16, 0, 0]}})},
	// 36 — une ombre, ça n'a pas d'ombre (au ras du sol)
	{t: 57.23, lieu: "salon_nuit", heure: "00:12", lampe: true, r: 1, cam: (d, k) => glisse(C(S3(-9.0, 3.4, 17.6), S3(-8.8, 0.8, 5.8), 46, 1), C(S3(-9.0, 3.0, 16.4), S3(-8.8, 0.8, 5.8), 44, 1), k),
		jeu: (t) => (<>
			{A(t, CLEMENCE, {nom: "d1", pos: VRAIE, lacet: 15, yeux: "surpris", bouche: "o", ouverts: true})}
			{A(t, CLEMENCE, {nom: "d2", pos: FAUSSE, lacet: -15, yeux: "peur", bouche: "dents", ouverts: true})}
			<OmbrePortee pieds={VRAIE} vers={VERS} />
		</>)},
	// 37 — j'ai montré la bonne
	{t: 59.01, lieu: "salon_nuit", heure: "00:12", lampe: true, r: 1, cam: (d, k) => glisse(C(S3(-6.0, 7.0, 19.4), S3(-7.4, 2.8, 5.8), 48, 1), C(S3(-6.0, 6.6, 18.4), S3(-7.4, 3.0, 5.8), 46, 1), k),
		jeu: (t, d) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: SA(-4.6, 8.8), lacet: 235, yeux: "determine", bouche: "ferme", a: {brasD: [lerp(10, 85, k01(d, 0, 0.3)), 0]}})}
			{A(t, CLEMENCE, {nom: "d1", pos: VRAIE, lacet: 30, yeux: "content", bouche: "grand_sourire"})}
			{A(t, CLEMENCE, {nom: "d2", pos: FAUSSE, lacet: -15, yeux: "peur", bouche: "ligne", ouverts: true})}
			<OmbrePortee pieds={VRAIE} vers={VERS} />
		</>)},
	// 38 — « Bien joué, grand frère. » (elle redevient ombre)
	{t: 60.1, lieu: "salon_nuit", heure: "00:12", lampe: true, r: 1.3, cam: (d, k) => glisse(face(FAUSSE, -15, 3.2, 0.2, 0, 38, 3, TC), face(FAUSSE, -15, 2.6, 0.2, 0, 36, 3, TC), k),
		jeu: (t, d) => d < 0.5 ? Change(t, FAUSSE, -15, 1 - k01(d, 0, 0.45), {yeux: "content", bouche: "sourire"})
			: Ombre(t, CLEMENCE, FAUSSE, -15, {nom: "om", bouche: "sourire", energie: energie("ombre", t)})},
	// 39 — elle s'est couchée sous les pieds de Clémence
	{t: 62.24, lieu: "salon_nuit", heure: "00:13", lampe: true, r: 1, cam: (d, k) => glisse(C(S3(-8.8, 10.4, 16.6), S3(-9.4, 0.8, 5.2), 44, 1), C(S3(-8.8, 9.8, 15.4), S3(-9.6, 1.0, 5.4), 42, 1), k),
		jeu: (t, d) => {const m = k01(d, 0, 0.9), s = 1 - k01(d, 0.9, 1.5);
			const p = FAUSSE.clone().lerp(VRAIE.clone().add(V(1.2, 0, 0.6)), doux(m));
			return (<>
				{A(t, CLEMENCE, {nom: "d1", pos: VRAIE, lacet: 15, yeux: "content", bouche: "sourire", regard: "droite"})}
				{s > 0.02 && Ombre(t, CLEMENCE, p, lerp(-15, -80, m), {nom: "om", a: m < 1 ? marche(t, 18) : {}}, s)}
				<OmbrePortee pieds={VRAIE} vers={VERS} opacite={lerp(0.85, 0.95, k01(d, 0.9, 1.5))} yeux={d > 0.9} />
			</>);}},
	// 40 — et elle est redevenue son ombre. Normale.
	{t: 63.82, lieu: "salon_nuit", heure: "00:13", lampe: true, r: 1, cam: (d, k) => glisse(C(VRAIE.clone().add(V(1.6, 7.6, 9.6)), VRAIE.clone().add(V(-0.6, 1.4, 1.8)), 44, 1), C(VRAIE.clone().add(V(1.4, 7.2, 8.8)), VRAIE.clone().add(V(-0.6, 1.4, 1.8)), 42, 1), k),
		jeu: (t, d) => (<>
			{A(t, CLEMENCE, {nom: "d1", pos: VRAIE, lacet: 15, yeux: "content", bouche: "grand_sourire", regard: "bas"})}
			<OmbrePortee pieds={VRAIE} vers={VERS} opacite={0.85} yeux={d < 1.15} />
		</>)},
	// 41 — Papa s'est réveillé
	{t: 66.22, lieu: "salon_nuit", heure: "00:14", r: 1.3, cam: (d, k) => glisse(face(P_PAPA, -15, 3.8, 0.4, -0.4, 40, 3, 1.1, 1.0), face(P_PAPA, -15, 3.2, 0.4, -0.3, 38, 3, 1.1, 1.0), k),
		jeu: (t, d) => A(t, PAPA, {nom: "papa", pos: P_PAPA, lacet: -15, dort: d < 0.35, yeux: "surpris", bouche: d < 0.35 ? "o" : "grand_o", ouverts: d > 0.35, a: ASSIS})},
	// 42 — « J'ai raté quelque chose ? »
	{t: 67.2, lieu: "salon_nuit", heure: "00:14", r: 1.3, cam: (d, k) => glisse(face(P_PAPA, -5, 3.2, 0.3, -0.2, 38, 3, 1.1, 1.0), face(P_PAPA, -5, 2.7, 0.3, -0.2, 36, 3, 1.1, 1.0), k),
		jeu: (t) => A(t, PAPA, {nom: "papa", pos: P_PAPA, lacet: -5, yeux: "blase", bouche: "ferme", energie: bla(t, 67.8, 68.6), a: ASSIS})},
	// 43 — le lendemain, Clémence a pleuré
	{t: 69.23, lieu: "salon", heure: "08:10", r: 1.3, cam: (d, k) => glisse(face(SA(0.6, 3.0), 0, 3.2, 0.2, 0, 38, 3, TC), face(SA(0.6, 3.0), 0, 2.7, 0.2, 0, 36, 3, TC), k),
		jeu: (t) => A(t, CLEMENCE, {nom: "cl", pos: SA(0.6, 3.0), lacet: 0, yeux: "pleure", bouche: "grand_o", ouverts: true, ampl: 1.6})},
	// 44 — elle a triché au Uno
	{t: 70.64, lieu: "salon", heure: "16:30", r: 1, cam: (d, k) => glisse(C(S3(7.2, 6.4, 9.0), S3(7.2, 4.2, -4.2), 42, 1), C(S3(7.2, 6.2, 8.2), S3(7.2, 4.4, -4.2), 40, 1), k),
		jeu: (t) => (<>
			{A(t, CLEMENCE, {nom: "cl", pos: T1, lacet: 0, yeux: "malin", bouche: "grand_sourire", a: MAIN_LEVEE})}
			<Carte pos={CARTE_LEVEE(T1, -1)} />
			{A(t, LUCAS, {nom: "lucas", pos: SA(9.0, -4.4), lacet: -30, yeux: "colere", bouche: "colere"})}
			<Cartes pos={SA(7.0, -2.2, 2.62)} />
		</>)},
	// 45 — et elle m'a pincé
	{t: 71.58, lieu: "salon", heure: "18:00", r: 1, cam: (d, k) => glisse(C(S3(0.2, 5.6, 13.0), S3(0.2, 3.0, 1.8), 42, 1), C(S3(0.2, 5.4, 12.2), S3(0.2, 3.2, 1.8), 40, 1), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: SA(1.6, 1.8), lacet: -20, yeux: "pleure", bouche: "dents", ouverts: true, ampl: 1.6})}
			{A(t, CLEMENCE, {nom: "cl", pos: SA(-1.2, 1.8), lacet: 70, yeux: "malin", bouche: "malin", a: {brasD: [80, 0]}})}
			<Bulle pos={tete(SA(1.6, 1.8)).add(V(0.9, 1.3, 0.4))} t={t} t0={71.76} texte="AÏE !" couleur="#ffe36b" />
		</>)},
	// 46 — j'ai jamais été aussi content
	{t: 72.52, lieu: "salon", heure: "18:00", r: 1.3, cam: (d, k) => glisse(face(SA(1.6, 1.8), -20, 3.4, 0.2, 0, 38, 3), face(SA(1.6, 1.8), -20, 2.8, 0.2, 0, 36, 3), k),
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: SA(1.6, 1.8), lacet: -20, yeux: "pleure", bouche: "grand_sourire", ouverts: true})},
	// 47 — Maman a effacé la vidéo des brocolis
	{t: 74.1, lieu: "salon", heure: "18:10", r: 1.3, cam: (d, k) => glisse(face(SA(4.4, 3.0), -10, 3.8, 0.2, 0.4, 40, 3, 1.04), face(SA(4.4, 3.0), -10, 3.2, 0.2, 0.3, 38, 3, 1.04), k),
		jeu: (t) => (<>
			{A(t, MAMAN, {nom: "maman", pos: SA(4.4, 3.0), lacet: -10, yeux: "determine", bouche: "ferme", regard: "bas", a: {brasD: [60, -10], brasG: [60, 10], cou: [14, 0, 0]}})}
			<Telephone pos={tete(SA(4.4, 3.0), 1.04).add(V(-0.4, -1.25, 1.5))} rot={[-25, -10, 0]} mode="video" s={1.0} />
		</>)},
	// 48 — enfin, presque toute
	{t: 75.85, lieu: "salon", heure: "18:10", r: 1.3, cam: (d, k) => glisse(face(SA(4.4, 3.0), -10, 3.4, 0.2, 0.3, 38, 3, 1.04), face(SA(4.4, 3.0), -10, 2.9, 0.2, 0.3, 36, 3, 1.04), k),
		jeu: (t) => (<>
			{A(t, MAMAN, {nom: "maman", pos: SA(4.4, 3.0), lacet: -10, yeux: "amoureux", bouche: "malin", a: {brasD: [60, -10], brasG: [60, 10]}})}
			<Telephone pos={tete(SA(4.4, 3.0), 1.04).add(V(-0.4, -1.25, 1.5))} rot={[-25, -10, 0]} mode="video" s={1.0} />
		</>)},
	// 49 — depuis, chaque soir, ses brocolis disparaissent de son assiette
	{t: 77.55, lieu: "salon_nuit", heure: "19:30", lampe: true, r: 1, cam: (d, k) => glisse(C(S3(6.4, 6.8, 7.4), S3(6.4, 4.2, -5.0), 46, 1), C(S3(6.4, 6.4, 6.6), S3(6.4, 4.4, -5.0), 44, 1), k),
		jeu: (t, d) => (<>
			{A(t, CLEMENCE, {nom: "cl", pos: T1, lacet: 0, yeux: "content", bouche: "sourire", regard: "droite", a: {cou: [0, -25, 0]}})}
			<Brocolis pos={ASSIETTE(T1)} n={d < 0.8 ? 4 : d < 1.4 ? 3 : d < 2.0 ? 1 : 0} />
			{Mur(t, CLEMENCE, SA(5.0, -9.94, 3.0), {nom: "mu", silhouette: true, yeux: "malin", a: {brasD: [lerp(10, 70, (Math.sin(d * 5) + 1) / 2), 0]}})}
		</>)},
	// 50 — elle jure que c'est pas elle
	{t: 80.37, lieu: "salon_nuit", heure: "19:31", lampe: true, r: 1.3, cam: (d, k) => glisse(face(T1, 0, 3.0, 0.2, 0, 38, 3, TC), face(T1, 0, 2.5, 0.2, 0, 36, 3, TC), k),
		jeu: (t) => A(t, CLEMENCE, {nom: "cl", pos: T1, lacet: 0, yeux: "surpris", bouche: "o", ouverts: true, regard: "haut", a: {cou: [0, Math.sin(t * 8) * 14, 0]}})},
	// 51 — je la crois (son ombre au mur, un brocoli à la main)
	{t: 81.7, lieu: "salon_nuit", heure: "19:31", lampe: true, r: 1, cam: (d, k) => glisse(C(S3(5.0, 5.4, -3.4), S3(5.0, 5.6, -9.9), 40, 1), C(S3(5.0, 5.5, -4.4), S3(5.0, 5.7, -9.9), 38, 1), k),
		jeu: (t) => (<>
			{Mur(t, CLEMENCE, SA(5.0, -9.94, 3.0), {nom: "mu", silhouette: true, yeux: "malin", a: {brasD: [95, 0]}})}
			<group position={SA(5.0, -9.6, 3.0 + 4.66 * TC - 0.3).add(V(-0.9, 0, 0)).toArray()}>
				<mesh scale={[0.32, 0.32, 0.08]} material={mat("#17151d", 0.95)}><sphereGeometry args={[1, 14, 10]} /></mesh>
				<mesh position={[0.1, -0.45, 0]} scale={[0.1, 0.32, 0.05]} material={mat("#17151d", 0.95)}><boxGeometry args={[1, 1, 1]} /></mesh>
			</group>
		</>)},
	// 52 — et toi, ton ombre, elle ferait quoi à ta place ?
	{t: 82.83, lieu: "salon_nuit", heure: "19:32", lampe: true, r: 1, cam: (d, k) => glisse(C(S3(0.2, 9.0, 18.0), S3(0.2, 3.2, -1.0), 48, 1), C(S3(0.2, 8.4, 16.6), S3(0.2, 3.4, -1.0), 46, 1), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: SA(-1.6, 2.6), lacet: 10, yeux: "content", bouche: "sourire", energie: energie("lucas", t)})}
			{A(t, CLEMENCE, {nom: "cl", pos: SA(1.4, 2.8), lacet: -10, yeux: "malin", bouche: "malin"})}
			{Mur(t, CLEMENCE, SA(1.8, -9.94, 1.4), {nom: "mu", silhouette: true, yeux: "content", a: {brasD: [150 + Math.sin(t * 7) * 18, 0]}})}
		</>)},
];

const planA = (t: number) => {
	let i = 0;
	for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_RECIT;
	return {i, k: k01(t, PLANS[i].t, fin), d: t - PLANS[i].t};
};

// ---------------------------------------------------------------- scène
const Scene: React.FC<{t: number}> = ({t}) => {
	const pret = usePret();
	const tt = Math.min(t, FIN_RECIT - 0.01);
	const {i, k, d} = planA(tt);
	const plan = PLANS[i];
	const brut = plan.cam(d, k, tt), r = plan.r ?? 1.6;
	const cam: Cam = {...brut, pos: brut.cible.clone().add(brut.pos.clone().sub(brut.cible).multiplyScalar(r)), fov: brut.fov + 4};
	const nuit = plan.lieu === "salon_nuit";
	// le lampadaire : éteint la nuit jusqu'au clic (52,62 s), allumé ensuite ; toujours allumé de jour
	const lampe = !nuit || plan.lampe === true || (i === 33 && d > 0.63);
	razActeurs();
	return (
		<>
			<Ciel />
			<Lumieres cible={SALON} force={nuit ? 0.78 : 1} />
			{nuit && <ambientLight color={lampe ? "#ffd9a8" : "#a9b6ff"} intensity={lampe ? 0.25 : 0.3} />}
			<Camera c={cam} />
			<Salon nuit={nuit} heure={plan.heure} lampe={lampe} />
			{pret && plan.jeu(tt, d, k)}
			<EffectComposer multisampling={0}>
				<N8AO aoRadius={1.6} intensity={2.2} distanceFalloff={0.6} quality="high" />
				<DepthOfField target={cam.cible} focalLength={0.05} bokehScale={cam.flou ?? 0} />
				<SMAA />
				<Vignette offset={0.35} darkness={nuit ? 0.5 : 0.35} />
			</EffectComposer>
		</>
	);
};

// ---------------------------------------------------------------- habillage
const EMOTION = 99;
const COULEURS_MOTS: Record<string, string> = {ombre: "#b9b0e8", lombre: "#b9b0e8", dombre: "#b9b0e8", minuit: "#ffd93b", vraie: "#ff8fb1", parfaite: "#b9b0e8",
	brocolis: "#7fdc6a", uno: "#ffd93b", pincé: "#ff9f5a", lampes: "#ffd93b", lampadaire: "#ffd93b", pareilles: "#ffd93b", bonbons: "#ff8fb1"};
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
const Bandeau: React.FC<{t: number}> = ({t}) => {
	if (t > 2.4) return null;
	const o = interpolate(t, [0, 0.15, 2.1, 2.4], [0, 1, 1, 0]);
	return (
		<AbsoluteFill style={{alignItems: "center", paddingTop: 190, opacity: o}}>
			<div style={{fontFamily: "Outfit", fontWeight: 900, fontSize: 70, color: "#ffffff", background: "#17151d", padding: "10px 34px", borderRadius: 20, border: "6px solid #b9b0e8"}}>PARTIE 2</div>
		</AbsoluteFill>
	);
};
const Carton: React.FC<{t: number}> = ({t}) => {
	const {fps} = useVideoConfig();
	if (t < FIN_RECIT) return null;
	const pop = spring({frame: Math.round((t - FIN_RECIT) * fps), fps, config: {damping: 11, stiffness: 200, mass: 0.6}});
	return (
		<AbsoluteFill style={{justifyContent: "center", alignItems: "center", backgroundColor: "rgba(12,10,16,0.72)"}}>
			<div style={{transform: `scale(${interpolate(pop, [0, 1], [0.6, 1])})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 112, lineHeight: 1.12, color: "#ffffff",
				WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textAlign: "center", maxWidth: 960, textShadow: "0 8px 0 rgba(0,0,0,0.4)"}}>
				ET TON <span style={{color: "#b9b0e8"}}>OMBRE</span>, ELLE FERAIT QUOI ?
			</div>
			<div style={{position: "absolute", bottom: 330, fontFamily: "Outfit", fontWeight: 900, fontSize: 64, color: "#ffd93b", WebkitTextStroke: "10px #0d0d10", paintOrder: "stroke fill",
				opacity: interpolate(t - FIN_RECIT, [0.5, 0.9], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}}>
				DIS-LE EN COMMENTAIRE 👇
			</div>
		</AbsoluteFill>
	);
};

const POPS = [35.06, 36.5, 71.76];
/** Musique coupée sur « Une ombre, ça n'a pas d'ombre », puis reprise basse. */
const volumeMusique = (f: number) => {
	const t = f / 30;
	if (t >= 57.15 && t < 58.6) return 0;
	if (t >= 58.6) return interpolate(t, [58.6, 60.0], [0, 0.85], {extrapolateRight: "clamp"});
	return 1;
};

export const OmbreP2: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = f / fps;
	return (
		<AbsoluteFill style={{backgroundColor: "#8fd0fb"}}>
			<AbsoluteFill style={{filter: t >= FIN_RECIT ? "blur(6px)" : "none"}}>
				<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
					<Scene t={t} />
				</ThreeCanvas>
			</AbsoluteFill>
			<Bandeau t={t} />
			<SousTitres f={f} />
			<Carton t={t} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			<Audio src={staticFile(`ep/${SLUG}/musique.mp3`)} volume={volumeMusique} />
			{POPS.map((p, j) => <Sequence key={j} from={Math.round(p * fps)} durationInFrames={20}><Audio src={staticFile("sfx/pop.wav")} volume={0.4} /></Sequence>)}
			{[13.4, 60.1, 62.3].map((p, j) => <Sequence key={j} from={Math.round(p * fps)} durationInFrames={30}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.42} /></Sequence>)}
			<Sequence from={Math.round(47.07 * fps)} durationInFrames={40}><Audio src={staticFile("sfx/ding.wav")} volume={0.5} /></Sequence>
			<Sequence from={Math.round(52.6 * fps)} durationInFrames={20}><Audio src={staticFile("sfx/k_clic.wav")} volume={0.6} /></Sequence>
		</AbsoluteFill>
	);
};

export const N_APERCUS_O2 = PLANS.length;
export const ApercuO2: React.FC = () => {
	const f = useCurrentFrame();
	const j = Math.min(f, PLANS.length - 1);
	const fin = j + 1 < PLANS.length ? PLANS[j + 1].t : FIN_RECIT;
	const t = (PLANS[j].t + fin) / 2;
	return (
		<AbsoluteFill style={{backgroundColor: "#8fd0fb"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
				<Scene t={t} />
			</ThreeCanvas>
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 70, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{j}</div>
		</AbsoluteFill>
	);
};
