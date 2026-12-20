// Décors du « Système » (Anime Cube, série 4, 20/12/2026 ; bible : episodes/serie-systeme.md). Une académie moderne-fantasy :
// pierre claire, grandes baies vitrées, bandeaux de néon cyan, enseignes lumineuses ; rien des places médiévales des autres séries.
//  - `CourSys` (`sysCour`) : cour de l'académie en U (bâtiment principal au nord, deux ailes), dalles claires, arbres en bacs, bancs,
//    lampadaires à néon, charrette du boulanger (`charrette` vrai), pigeons (`pigeons` n), grille au sud ouverte sur la rue et les tours
//    de la ville. Props `t`, `charrette`, `pigeons`, `ecranGeant` (vrai : écran au-dessus de l'entrée).
//  - `CouloirSys` (`sysCouloir`) : long couloir, casiers marine à gauche (x −), fenêtres à droite (x +), néons au plafond.
//  - `CantineSys` (`sysCantine`) : salle à trois rangées de longues tables et bancs, comptoir du self au fond, baies à l'est, enseigne
//    « CANTINE » ; props `plateaux` (vrai : plateaux sur les tables).
//  - `ChambreSys` (`sysChambre`) : chambre d'internat de Noa : lit, table de chevet et réveil (`heure` « 09:00 »), bureau, fenêtre du matin.
//  - `BlancSys` (`sysBlanc`) : salle blanche infinie des Correcteurs (sol brillant, fond blanc sans horizon).
// Repères LOCAUX dans `SYS`, lumières `ECL_SYS.<cas>`, registre `LIEUX_SYS` (même forme que `LIEUX` de Decors4, sans le toucher).
// Contrôle : composition `TestSysteme` (entrée réduite `src/index-a37.tsx`) → `/usr/bin/python3 outils/planche_systeme.py decors`.
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {Halo, Lot, Maillages, Nuages, Point, boite, cylindre} from "./Archi4";
import {alea, toile} from "./Tex4";
import {bois2, dalles2, damier2, enduit, matJeu, matLumi, matUni, pierre2} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";
import {Pigeon} from "../../../../bibliotheque/three/objets/Oiseaux";
import {Baguette} from "../../../../bibliotheque/three/objets/ObjetsFete";
import {Croissant} from "../../../../bibliotheque/three/objets/ObjetsTable";

type P = Partial<Eclairage4Props>;
const POLICE = '"Outfit", "Arial Black", sans-serif';
const CYAN = "#38d6ff";

/** Origines (monde) et repères (LOCAUX) pour filmer. */
export const SYS = {
	cour: {O: [71000, 0, 0] as V3,
		/** cour dallée x ±28, z −28 (marches du bâtiment principal) → +30 (grille) ; ailes au-delà de |x| 28 (caméra dedans = mur) */ demiX: 28, zFond: -28, zGrille: 30,
		/** entrée vitrée du bâtiment (bas des marches) */ entree: [0, 0, -27] as V3,
		/** charrette du boulanger (le boulanger se tient derrière, à x +1,8 ; elle regarde −x) */ charrette: [16, 0, 6] as V3, boulanger: [17.9, 0, 6] as V3,
		/** pigeons : au sol autour de ce point */ pigeons: [-8, 0, 12] as V3,
		/** foule de l'ouverture : centre de la cour */ centre: [0, 0, 4] as V3},
	couloir: {O: [72000, 0, 0] as V3, X: 4.5, Z: 40, H: 7.5, /** face des casiers (x) */ casiers: -3.5, /** fenêtres (x) */ fenetres: 4.5},
	cantine: {O: [73000, 0, 0] as V3, X: 16, Z: 13, H: 9,
		/** trois rangées de tables (centre x), le long de z de −8 à +8 ; plateau à 2,4 ; bancs à ±1,9 du centre (assise 1,42) */ tables: [-9, 0, 9], hTable: 2.4, hBanc: 1.42, bancDx: 1.9,
		/** place de Noa (assis, regarde +x vers la table du milieu) et de Bao (en face, regarde −x) */ noa: [-1.9, 0, 1.5] as V3, bao: [1.9, 0, 1.5] as V3,
		/** comptoir du self (fond, z −13) */ comptoir: [0, 0, -11.6] as V3},
	chambre: {O: [74000, 0, 0] as V3, X: 6, Z: 5, H: 6.5, /** lit le long du mur x −6 ; matelas à 1,6 ; oreiller vers z −5 */ lit: [-3.9, 0, 0] as V3, hLit: 1.6,
		/** réveil sur la table de chevet */ reveil: [-1.4, 2.05, -3.9] as V3, fenetre: [2.2, 3.6, -5] as V3},
	blanc: {O: [75000, 0, 0] as V3},
};

// ================================================================ matières et textures
const mats = () => ({
	dalle: matJeu("sys-dalle", dalles2("sys-dalle", ["#c8c6c0", "#d2d0ca", "#bcbab4", "#d8d6d0"], "#8a8884", 5, 1024, 0.15, 0.2), 6, {rug: 0.8}),
	pierre: matJeu("sys-pierre", pierre2("sys-pierre", ["#d8d2c6", "#e0dace", "#ccc6ba", "#e6e0d4"], "#9a948a", 6), 4),
	verre: new THREE.MeshStandardMaterial({color: "#5a86b8", roughness: 0.12, metalness: 0.4, emissive: "#16304e", emissiveIntensity: 0.6}),
	cadre: matUni("#2a3040", 0.45, 0.5), metal: matUni("#9aa2ae", 0.35, 0.7), noir: matUni("#1a1c22", 0.6),
	neon: matLumi(CYAN, 2.2), neonB: matLumi("#e8f6ff", 1.8),
	marine: matUni("#1f2a46", 0.6), creme: matUni("#ebe5d8", 0.9), plafond: matUni("#f2f0ea", 0.95),
	boisC: matJeu("sys-boisC", bois2("sys-boisC", "#a8784a", 5), 2, {rug: 0.7}), boisF: matJeu("sys-boisF", bois2("sys-boisF", "#5a3a22", 6), 2, {rug: 0.8}),
	feuille: new THREE.MeshStandardMaterial({color: "#4a9a4a", roughness: 0.85, flatShading: true}), feuille2: new THREE.MeshStandardMaterial({color: "#3a7a3e", roughness: 0.85, flatShading: true}),
	tronc: matUni("#5a3e2a", 0.9), terre: matUni("#4a3626", 1), inox: matUni("#c8ccd2", 0.3, 0.7),
});
type Mats = ReturnType<typeof mats>;

/** Enseigne lumineuse : fond sombre, texte néon. */
const texEnseigne = (texte: string, c: string, w = 1024, h = 256) => toile(`sys-ens-${texte}-${c}`, w, h, (g) => {
	g.fillStyle = "#0c1424"; g.fillRect(0, 0, w, h);
	g.strokeStyle = c; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
	g.font = `900 ${Math.round(h * 0.5)}px ${POLICE}`; g.textAlign = "center"; g.textBaseline = "middle";
	g.shadowColor = c; g.shadowBlur = 30; g.fillStyle = c; g.fillText(texte, w / 2, h / 2 + 6); g.shadowBlur = 0; g.fillStyle = "#ffffff"; g.globalAlpha = 0.7; g.fillText(texte, w / 2, h / 2 + 6);
});
/** Écran géant au-dessus de l'entrée : emblème (un écran) + « ACADÉMIE ». */
const texGrandEcran = () => toile("sys-grand-ecran", 1024, 512, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, "#0a2442"); d.addColorStop(1, "#06121f"); g.fillStyle = d; g.fillRect(0, 0, 1024, 512);
	g.strokeStyle = CYAN; g.lineWidth = 12; g.strokeRect(20, 20, 984, 472);
	g.strokeStyle = CYAN; g.lineWidth = 16; g.strokeRect(422, 70, 180, 130); g.fillStyle = CYAN; g.fillRect(472, 220, 80, 16);
	g.font = `900 120px ${POLICE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = CYAN; g.shadowBlur = 24; g.fillStyle = "#e8fbff"; g.fillText("ACADÉMIE", 512, 360);
	g.shadowBlur = 0; g.fillStyle = "rgba(255,255,255,0.05)"; for (let y = 24; y < 490; y += 8) g.fillRect(24, y, 976, 3);
});
/** Casiers : portes marine à fentes d'aération, poignée, numéro (toile répétée par casier). */
const texCasiers = () => toile("sys-casiers", 256, 512, (g) => {
	g.fillStyle = "#24325a"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#1a2442"; g.fillRect(0, 0, 8, 512); g.fillRect(248, 0, 8, 512); g.fillRect(0, 0, 256, 8); g.fillRect(0, 504, 256, 8);
	g.fillStyle = "#14203a"; for (let k = 0; k < 6; k++) g.fillRect(60, 40 + k * 16, 136, 7);
	g.fillStyle = "#b8c0cc"; g.fillRect(200, 240, 18, 60); g.fillStyle = "#e8ecf2"; g.font = `900 30px ${POLICE}`; g.textAlign = "center"; g.fillText(String(100 + Math.floor(Math.random() * 0) + 1), 128, 200);
}, [1, 1]);
/** Ciel vu par une fenêtre (jour) : dégradé bleu, deux nuages, bas des tours. */
const texCiel = () => toile("sys-ciel-fenetre", 256, 256, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, "#7cb8f4"); d.addColorStop(1, "#dcecfa"); g.fillStyle = d; g.fillRect(0, 0, 256, 256);
	g.fillStyle = "rgba(255,255,255,0.9)"; for (const [x, y, r] of [[60, 70, 26], [90, 64, 32], [124, 72, 22], [190, 120, 20], [214, 114, 26]]) {g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();}
	g.fillStyle = "#9ab0c8"; g.fillRect(0, 200, 60, 56); g.fillRect(150, 180, 50, 76); g.fillStyle = "#b8cadc"; g.fillRect(70, 214, 70, 42);
});
/** Façade de tour de la ville (fenêtres allumées en grille). */
const texTour = (seed: number) => toile(`sys-tour-${seed}`, 128, 256, (g) => {
	const r = alea(seed); g.fillStyle = ["#5a6a86", "#6a7894", "#4e5c78"][seed % 3]; g.fillRect(0, 0, 128, 256);
	for (let y = 8; y < 256; y += 16) for (let x = 8; x < 128; x += 16) {g.fillStyle = r() < 0.3 ? "#cfe6ff" : "#2e3a52"; g.fillRect(x, y, 9, 10);}
}, [1, 3]);
/** Réveil numérique : chiffres cyan sur fond noir. */
const texReveil = (h: string) => toile(`sys-reveil-${h}`, 256, 128, (g) => {g.fillStyle = "#06080c"; g.fillRect(0, 0, 256, 128); g.font = `900 84px ${POLICE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = CYAN; g.shadowBlur = 14; g.fillStyle = CYAN; g.fillText(h, 128, 70);});
const texPoster = () => toile("sys-poster", 256, 360, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 360); d.addColorStop(0, "#1a1a3a"); d.addColorStop(1, "#4a1a3a"); g.fillStyle = d; g.fillRect(0, 0, 256, 360);
	g.fillStyle = "#ffcf4a"; g.beginPath(); g.moveTo(128, 60); g.lineTo(160, 170); g.lineTo(96, 170); g.closePath(); g.fill(); g.fillRect(118, 170, 20, 90);
	g.font = `900 42px ${POLICE}`; g.textAlign = "center"; g.fillStyle = "#ffffff"; g.fillText("RANG S", 128, 316);
});
const matTex = (t: THREE.Texture, o: {lumi?: number; rug?: number} = {}) => o.lumi ? new THREE.MeshBasicMaterial({map: t, toneMapped: false, color: new THREE.Color(1, 1, 1).multiplyScalar(o.lumi)}) : new THREE.MeshStandardMaterial({map: t, roughness: o.rug ?? 0.6});

// ================================================================ briques
/** Arbre en bac : tronc, trois boules de feuillage à facettes, bac de pierre. */
const Arbre: React.FC<{p: V3; s?: number; M: Mats; seed?: number}> = ({p, s = 1, M, seed = 1}) => {
	const r = alea(seed);
	return (<group position={p} scale={s}>
		<mesh geometry={boite(3.2, 1.2, 3.2)} material={M.pierre} position={[0, 0.6, 0]} castShadow receiveShadow />
		<mesh geometry={boite(2.8, 0.1, 2.8)} material={M.terre} position={[0, 1.2, 0]} />
		<mesh geometry={cylindre(0.28, 0.4, 5, 7)} material={M.tronc} position={[0, 3.6, 0]} castShadow />
		{[[0, 7.4, 0, 2.6], [1.4, 6.4, 0.6, 1.9], [-1.3, 6.6, -0.5, 2.0], [0.3, 8.6, -0.4, 1.7]].map(([x, y, z, rr], i) => (
			<mesh key={i} material={i % 2 ? M.feuille2 : M.feuille} position={[x, y, z]} rotation={[r(), r() * 3, 0]} castShadow><icosahedronGeometry args={[rr, 0]} /></mesh>))}
	</group>);
};
const Banc: React.FC<{p: V3; ry?: number; M: Mats}> = ({p, ry = 0, M}) => (<group position={p} rotation={[0, ry, 0]}>
	<mesh geometry={boite(4, 0.18, 1.1)} material={M.boisC} position={[0, 1.4, 0]} castShadow receiveShadow />
	<mesh geometry={boite(4, 0.9, 0.14)} material={M.boisC} position={[0, 2.1, -0.5]} castShadow />
	{[-1.7, 1.7].map((x) => <mesh key={x} geometry={boite(0.14, 1.4, 1)} material={M.cadre} position={[x, 0.7, 0]} castShadow />)}
</group>);
/** Lampadaire moderne : mât sombre, tête à barre de néon cyan. */
const Lampadaire: React.FC<{p: V3; M: Mats; lumiere?: number}> = ({p, M, lumiere = 0}) => (<group position={p}>
	<mesh geometry={cylindre(0.14, 0.2, 8, 8)} material={M.cadre} position={[0, 4, 0]} castShadow />
	<mesh geometry={boite(2.2, 0.22, 0.5)} material={M.cadre} position={[0.8, 8.05, 0]} castShadow />
	<mesh geometry={boite(1.9, 0.08, 0.36)} material={M.neon} position={[0.8, 7.9, 0]} />
	{lumiere > 0 && <Point p={[0.8, 7.4, 0]} c={CYAN} i={lumiere} portee={12} />}
</group>);
/** Charrette du boulanger : caisse de bois sur deux roues, auvent rayé, pains (baguettes, croissants). Regarde −x (le client à −x). */
const Charrette: React.FC<{p: V3; M: Mats; auvent?: boolean; ry?: number; s?: number}> = ({p, M, auvent = true, ry = 0, s = 1}) => {
	const raye = useMemo(() => matTex(toile("sys-auvent", 256, 64, (g) => {for (let i = 0; i < 8; i++) {g.fillStyle = i % 2 ? "#f4f0e6" : "#d8423a"; g.fillRect(i * 32, 0, 32, 64);}})), []);
	return (<group position={p} rotation={[0, ry, 0]} scale={s}>
		<mesh geometry={boite(2.6, 1.6, 5)} material={M.boisC} position={[0, 2.0, 0]} castShadow receiveShadow />
		<mesh geometry={boite(2.8, 0.2, 5.2)} material={M.boisF} position={[0, 2.85, 0]} castShadow />
		{[-1, 1].map((k) => <group key={k} position={[0, 1.1, k * 1.6]}>
			<mesh geometry={cylindre(1.1, 1.1, 0.24, 14)} material={M.boisF} rotation={[0, 0, Math.PI / 2]} position={[k > 0 ? 1.45 : 1.45, 0, 0]} castShadow />
			<mesh geometry={cylindre(1.1, 1.1, 0.24, 14)} material={M.boisF} rotation={[0, 0, Math.PI / 2]} position={[-1.45, 0, 0]} castShadow />
		</group>)}
		{/* bras de la charrette (vers +x, côté du boulanger) */}
		{[-1.8, 1.8].map((z) => <mesh key={z} geometry={boite(2.6, 0.16, 0.16)} material={M.boisF} position={[2.4, 2.2, z]} castShadow />)}
		{/* montants et auvent rayé */}
		{auvent && [[-1.2, -2.4], [-1.2, 2.4], [1.2, -2.4], [1.2, 2.4]].map(([x, z], i) => <mesh key={i} geometry={boite(0.12, 3.2, 0.12)} material={M.boisF} position={[x, 4.4, z]} castShadow />)}
		{auvent && <mesh material={raye} position={[0, 6.1, 0]} rotation={[0, 0, -0.18]} castShadow><boxGeometry args={[3.4, 0.12, 5.6]} /></mesh>}
		{/* pains */}
		{[-1.6, -0.6, 0.4].map((z, i) => <group key={i} position={[-0.2, 3.15, z]} rotation={[0, Math.PI / 2 + (i - 1) * 0.15, 0]} scale={0.55}><Baguette /></group>)}
		{[[0.5, 1.4], [-0.4, 1.8], [0.4, 2.1], [-0.3, 1.0]].map(([x, z], i) => <group key={i} position={[x, 3.0, z]} rotation={[0, i * 1.3, 0]} scale={0.5}><Croissant /></group>)}
	</group>);
};

/** Charrette du boulanger seule (a37 : portée au-dessus de la tête de Noa) ; `auvent` faux = sans montants ni toit rayé. */
export const CharretteSys: React.FC<{p: V3; ry?: number; s?: number; auvent?: boolean}> = (q) => {const M = useMemo(mats, []); return <Charrette M={M} {...q} />;};
/** Grand écran de l'entrée avec un texte rouge (« EXAMEN|DANS 7 JOURS » : `|` sépare les lignes). */
const texGrandEcranTexte = (txt: string) => toile(`sys-grand-ecran-t-${txt}`, 1024, 512, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, "#3a0a12"); d.addColorStop(1, "#1a0508"); g.fillStyle = d; g.fillRect(0, 0, 1024, 512);
	g.strokeStyle = "#ff3a4a"; g.lineWidth = 14; g.strokeRect(20, 20, 984, 472);
	const L = txt.split("|"); g.font = `900 ${L.length > 1 ? 124 : 150}px ${POLICE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "#ff3a4a"; g.shadowBlur = 30; g.fillStyle = "#ffe8ea";
	L.forEach((l, i) => g.fillText(l, 512, 256 + (i - (L.length - 1) / 2) * 150));
	g.shadowBlur = 0; g.fillStyle = "rgba(255,255,255,0.05)"; for (let y = 24; y < 490; y += 8) g.fillRect(24, y, 976, 3);
});

// ================================================================ cour de l'académie
export type PropsCourSys = {t: number; charrette?: boolean; pigeons?: number; ecranGeant?: boolean; ecranTexte?: string};
export const CourSys: React.FC<PropsCourSys> = ({t, charrette = true, pigeons = 10, ecranGeant = true, ecranTexte}) => {
	const M = useMemo(mats, []);
	const ecran = useMemo(() => matTex(ecranTexte ? texGrandEcranTexte(ecranTexte) : texGrandEcran(), {lumi: 1.5}), [ecranTexte]);
	const tours = useMemo(() => [0, 1, 2].map((s) => matTex(texTour(s), {rug: 0.5})), []);
	const lots = useMemo(() => {
		const l = new Lot(), env = new Lot();
		env.add(M.dalle, boite(90, 0.2, 110), [0, -0.1, 0]);
		// bâtiment principal (nord) : 4 niveaux, baies vitrées en bandes, bandeaux de néon, entrée vitrée, marches
		const zf = -28, W = 58, Hb = 24;
		env.add(M.pierre, boite(W, Hb, 12), [0, Hb / 2, zf - 6]);
		for (let k = 0; k < 4; k++) {
			const y = 3.2 + k * 5.6;
			for (let x = -W / 2 + 3; x < W / 2 - 2; x += 5) if (!(k === 0 && Math.abs(x) < 6)) {l.add(M.verre, boite(3.8, 3.4, 0.2), [x, y + 1.2, zf + 0.05]); l.add(M.cadre, boite(4.1, 0.2, 0.3), [x, y - 0.55, zf + 0.12]);}
			if (k > 0) l.add(M.neon, boite(W, 0.16, 0.12), [0, y - 1.1, zf + 0.2]);
		}
		l.add(M.verre, boite(9, 6.2, 0.2), [0, 3.1, zf + 0.06]); l.add(M.cadre, boite(9.6, 0.4, 0.5), [0, 6.3, zf + 0.2]);
		for (const x of [-3, 0, 3]) l.add(M.cadre, boite(0.2, 6.2, 0.3), [x, 3.1, zf + 0.12]);
		for (let s = 0; s < 3; s++) env.add(M.pierre, boite(16 - s * 1.2, 0.3, 1.2), [0, 0.15 + s * 0.3, zf + 2.6 - s * 0.9]);
		env.add(M.pierre, boite(W + 2, 1, 13), [0, Hb + 0.5, zf - 6]);
		// ailes est et ouest (perpendiculaires), même style, plus basses
		for (const sx of [-1, 1]) {
			const xa = sx * 34, Ha = 17;
			env.add(M.pierre, boite(12, Ha, 46), [xa, Ha / 2, -5]);
			for (let k = 0; k < 3; k++) {
				const y = 3.2 + k * 5.6;
				for (let z = -24; z < 16; z += 5) {l.add(M.verre, boite(0.2, 3.4, 3.8), [xa - sx * 6.05, y + 1.2, z]); l.add(M.cadre, boite(0.3, 0.2, 4.1), [xa - sx * 6.12, y - 0.55, z]);}
				if (k > 0) l.add(M.neon, boite(0.12, 0.16, 46), [xa - sx * 6.2, y - 1.1, -5]);
			}
			env.add(M.pierre, boite(13, 1, 47), [xa, Ha + 0.5, -5]);
			// murets et grille au sud, de l'aile au portail
			l.add(M.pierre, boite(22, 1.4, 1), [sx * 17, 0.7, 30]);
			for (let x = 7; x < 28; x += 0.9) l.add(M.cadre, boite(0.12, 3.6, 0.12), [sx * x, 3.1, 30]);
			l.add(M.cadre, boite(22, 0.16, 0.16), [sx * 17, 4.8, 30]);
			l.add(M.pierre, boite(1.6, 6, 1.6), [sx * 6.2, 3, 30]); l.add(M.neon, boite(1.7, 0.16, 1.7), [sx * 6.2, 5.6, 30]);
		}
		// allée centrale plus claire
		l.add(matUni("#e2e0da", 0.7), boite(8, 0.04, 56), [0, 0.02, 2]);
		return {obj: l.fusion(), env: env.fusion()};
	}, [M]);
	const r = alea(41);
	return (<group>
		<Maillages lot={lots.env} />
		<Maillages lot={lots.obj} />
		{ecranGeant && <mesh material={ecran} position={[0, 10.6, -27.7]}><planeGeometry args={[10, 5]} /></mesh>}
		{[[-12, -10], [12, -10], [-14, 14], [14, 18]].map(([x, z], i) => <Arbre key={i} p={[x, 0, z]} M={M} seed={i + 3} s={0.95 + 0.1 * (i % 2)} />)}
		{[[-12, -4, 0], [12, -4, 0], [-20, 6, Math.PI / 2], [-6, 20, Math.PI]].map(([x, z, ry], i) => <Banc key={i} p={[x, 0, z]} ry={ry} M={M} />)}
		{[[-7, -16], [7, -16], [-7, 10], [7, 10], [-7, 24], [7, 24]].map(([x, z], i) => <Lampadaire key={i} p={[x, 0, z]} M={M} />)}
		{charrette && <Charrette p={SYS.cour.charrette} M={M} />}
		{Array.from({length: pigeons}, (_, i) => {const a = r() * 6.28, d = 1 + r() * 4; return <Pigeon key={i} p={[SYS.cour.pigeons[0] + Math.cos(a) * d, 0, SYS.cour.pigeons[2] + Math.sin(a) * d]} ry={r() * 6.28} s={0.9} t={t} marche={i % 3 === 0 ? 1 : 0} graine={i * 7} />;})}
		{/* la ville derrière la grille : tours aux fenêtres allumées, néons sur les toits */}
		{Array.from({length: 14}, (_, i) => {const x = -90 + i * 13.5 + (r() - 0.5) * 6, z = 70 + r() * 60, h = 30 + r() * 60, w = 9 + r() * 6;
			return <group key={i}><mesh material={tours[i % 3]} position={[x, h / 2, z]}><boxGeometry args={[w, h, w]} /></mesh>{i % 3 === 0 && <mesh material={M.neon} position={[x, h + 0.3, z - w / 2]}><boxGeometry args={[w, 0.4, 0.2]} /></mesh>}</group>;})}
		{Array.from({length: 10}, (_, i) => {const x = -80 + i * 17, z = -70 - r() * 40, h = 50 + r() * 50, w = 10 + r() * 6; return <mesh key={"n" + i} material={tours[(i + 1) % 3]} position={[x, h / 2, z]}><boxGeometry args={[w, h, w]} /></mesh>;})}
		<Nuages centre={[0, 120, -200]} n={8} etendue={[400, 60]} />
		<Halo p={[0, 10.6, -27.4]} c={CYAN} s={14} o={0.18} />
	</group>);
};

// ================================================================ couloir
export const CouloirSys: React.FC<{t: number}> = () => {
	const M = useMemo(mats, []);
	const {X, Z, H} = SYS.couloir;
	const casier = useMemo(() => matTex(texCasiers(), {rug: 0.45}), []);
	const ciel = useMemo(() => matTex(texCiel(), {lumi: 1.25}), []);
	const sol = useMemo(() => matJeu("sys-sol-couloir", damier2("sys-sol-couloir", "#8e9ab0", "#7e8aa0"), [4, 34], {rug: 0.3}), []);
	const lots = useMemo(() => {
		const l = new Lot(), env = new Lot();
		env.add(sol, boite(2 * X, 0.2, 2 * Z), [0, -0.1, 0]);
		env.add(M.creme, boite(0.3, H, 2 * Z), [-X - 0.15, H / 2, 0]); env.add(M.creme, boite(0.3, H, 2 * Z), [X + 0.15, H / 2, 0]);
		env.add(M.plafond, boite(2 * X, 0.3, 2 * Z), [0, H + 0.15, 0]); env.add(M.creme, boite(2 * X, H, 0.3), [0, H / 2, -Z - 0.15]); env.add(M.creme, boite(2 * X, H, 0.3), [0, H / 2, Z + 0.15]);
		// soubassement marine côté fenêtres, plinthes
		l.add(M.marine, boite(0.1, 2.4, 2 * Z), [X - 0.05, 1.2, 0]); l.add(M.marine, boite(2 * X, 2.4, 0.1), [0, 1.2, -Z + 0.05]);
		// néons au plafond tous les 5
		for (let z = -Z + 3; z < Z; z += 5) l.add(M.neonB, boite(0.5, 0.12, 3), [0, H - 0.08, z]);
		// porte au fond
		l.add(M.boisF, boite(3, 5, 0.2), [0, 2.5, -Z + 0.1]); l.add(M.metal, boite(0.4, 0.12, 0.2), [1, 2.5, -Z + 0.25]);
		return {obj: l.fusion(), env: env.fusion()};
	}, [M, sol, X, Z, H]);
	return (<group>
		<Maillages lot={lots.env} ombre={false} />
		<Maillages lot={lots.obj} />
		{/* rangée de casiers (deux étages) contre le mur ouest */}
		{Array.from({length: Math.floor((2 * Z - 4) / 1.3)}, (_, i) => <group key={i} position={[SYS.couloir.casiers - 0.5, 0, -Z + 2 + i * 1.3]}>
			{[0, 1].map((k) => <mesh key={k} material={casier} position={[0, 0.2 + 1.95 * k + 0.95, 0]} castShadow receiveShadow><boxGeometry args={[1, 1.9, 1.25]} /></mesh>)}
		</group>)}
		{/* fenêtres à l'est (ciel et tours), montants */}
		{Array.from({length: 13}, (_, i) => -Z + 4 + i * 6).map((z) => <group key={z}>
			<mesh material={ciel} position={[X - 0.02, 4.4, z]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[3.6, 3.2]} /></mesh>
			<mesh geometry={boite(0.2, 3.4, 0.16)} material={M.cadre} position={[X - 0.08, 4.4, z]} />
			<mesh geometry={boite(0.2, 0.16, 3.8)} material={M.cadre} position={[X - 0.08, 4.4, z]} />
		</group>)}
		{[-30, -10, 10, 30].map((z, i) => <Point key={z} p={[0, H - 0.8, z]} c="#e8f2ff" i={22} portee={16} ombre={i === 1} />)}
		<Point p={[X - 1, 4.4, 0]} c="#dceaff" i={14} portee={20} />
	</group>);
};

// ================================================================ cantine
const Plateau: React.FC<{p: V3; ry?: number; plein?: boolean}> = ({p, ry = 0, plein = true}) => (<group position={p} rotation={[0, ry, 0]}>
	<mesh geometry={boite(1.4, 0.06, 1.0)} material={matUni("#d8642e", 0.5)} position={[0, 0.03, 0]} receiveShadow />
	{plein && <>
		<mesh geometry={cylindre(0.3, 0.26, 0.08, 14)} material={matUni("#f4f2ee", 0.4)} position={[-0.3, 0.1, 0.05]} />
		<mesh position={[-0.3, 0.16, 0.05]} scale={[0.22, 0.08, 0.2]} material={matUni("#e8c860", 0.7)}><sphereGeometry args={[1, 8, 6]} /></mesh>
		<mesh geometry={boite(0.36, 0.2, 0.36)} material={matUni("#f4f2ee", 0.4)} position={[0.35, 0.13, -0.2]} />
		<mesh geometry={cylindre(0.12, 0.1, 0.36, 10)} material={matUni("#9ac8e8", 0.2, 0.1)} position={[0.4, 0.21, 0.28]} />
	</>}
</group>);
export const CantineSys: React.FC<{t: number; plateaux?: boolean}> = ({plateaux = true}) => {
	const M = useMemo(mats, []);
	const {X, Z, H, tables, hTable, hBanc, bancDx} = SYS.cantine;
	const sol = useMemo(() => matJeu("sys-sol-cantine", damier2("sys-sol-cantine", "#d8d4cc", "#b8b6b0"), [8, 7], {rug: 0.35}), []);
	const ciel = useMemo(() => matTex(texCiel(), {lumi: 1.3}), []);
	const ens = useMemo(() => matTex(texEnseigne("CANTINE", CYAN), {lumi: 1.6}), []);
	const lots = useMemo(() => {
		const l = new Lot(), env = new Lot();
		env.add(sol, boite(2 * X, 0.2, 2 * Z), [0, -0.1, 0]);
		env.add(M.creme, boite(2 * X, H, 0.3), [0, H / 2, -Z - 0.15]); env.add(M.creme, boite(2 * X, H, 0.3), [0, H / 2, Z + 0.15]);
		env.add(M.creme, boite(0.3, H, 2 * Z), [-X - 0.15, H / 2, 0]); env.add(M.creme, boite(0.3, H, 2 * Z), [X + 0.15, H / 2, 0]);
		env.add(M.plafond, boite(2 * X, 0.3, 2 * Z), [0, H + 0.15, 0]);
		for (const [w, p] of [[2 * X, [0, 1.2, -Z + 0.06]], [2 * X, [0, 1.2, Z - 0.06]]] as [number, V3][]) l.add(M.marine, boite(w, 2.4, 0.1), p);
		l.add(M.marine, boite(0.1, 2.4, 2 * Z), [-X + 0.06, 1.2, 0]);
		// tables longues et bancs
		for (const x of tables) {
			l.add(matUni("#e8e4dc", 0.45), boite(2.6, 0.16, 16), [x, hTable, 0]);
			for (const z of [-7, 0, 7]) l.add(M.metal, boite(0.2, hTable, 0.2), [x, hTable / 2, z]);
			for (const s of [-1, 1]) {l.add(M.boisC, boite(0.9, 0.14, 15.4), [x + s * bancDx, hBanc, 0]); for (const z of [-6.5, 0, 6.5]) l.add(M.metal, boite(0.16, hBanc, 0.16), [x + s * bancDx, hBanc / 2, z]);}
		}
		// comptoir du self au fond, vitrine, piles de plateaux
		l.add(M.inox, boite(16, 2.6, 1.6), [0, 1.3, -Z + 1.4]); l.add(matUni("#2a3040", 0.4), boite(16, 0.12, 1.7), [0, 2.66, -Z + 1.4]);
		l.add(new THREE.MeshStandardMaterial({color: "#cfe6f4", roughness: 0.05, transparent: true, opacity: 0.35}), boite(15, 1.2, 0.06), [0, 3.4, -Z + 1.9]);
		for (let k = 0; k < 6; k++) l.add(matUni(["#e8c860", "#c8442e", "#6aa040", "#f0e8d8"][k % 4], 0.6), boite(1.6, 0.3, 1.0), [-6 + k * 2.4, 2.85, -Z + 1.2]);
		for (let k = 0; k < 12; k++) l.add(matUni("#d8642e", 0.5), boite(1.4, 0.05, 1.0), [9.6, 2.72 + k * 0.07, -Z + 1.4]);
		// lampes suspendues
		for (const x of tables) for (const z of [-5, 5]) {l.add(M.cadre, boite(0.04, H - 6.2, 0.04), [x, (H + 6.2) / 2, z]); l.add(M.neonB, boite(1.2, 0.1, 3), [x, 6.1, z]); l.add(M.cadre, boite(1.4, 0.16, 3.2), [x, 6.22, z]);}
		return {obj: l.fusion(), env: env.fusion()};
	}, [M, sol, X, Z, H, tables, hTable, hBanc, bancDx]);
	const r = alea(77);
	return (<group>
		<Maillages lot={lots.env} ombre={false} />
		<Maillages lot={lots.obj} />
		{/* baies à l'est */}
		{[-8, 0, 8].map((z) => <group key={z}><mesh material={ciel} position={[X - 0.02, 4.8, z]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[6, 6]} /></mesh>
			<mesh geometry={boite(0.2, 6.2, 0.2)} material={M.cadre} position={[X - 0.1, 4.8, z]} /><mesh geometry={boite(0.2, 0.2, 6.2)} material={M.cadre} position={[X - 0.1, 4.8, z]} /></group>)}
		<mesh material={ens} position={[0, 7.2, -Z + 0.05]}><planeGeometry args={[8, 2]} /></mesh>
		<Halo p={[0, 7.2, -Z + 0.4]} c={CYAN} s={10} o={0.15} />
		{plateaux && SYS.cantine.tables.flatMap((x, i) => [-6, -3.5, 3.5, 6].map((z, j) => (i === 1 && Math.abs(z) < 4) ? null : <Plateau key={`${i}-${j}`} p={[x + (j % 2 ? 0.6 : -0.6), SYS.cantine.hTable + 0.08, z + (r() - 0.5)]} ry={(r() - 0.5) * 0.4} />))}
		{[-9, 0, 9].map((x, i) => <Point key={x} p={[x, 5.6, 0]} c="#f2f6ff" i={20} portee={18} ombre={i === 1} />)}
		<Point p={[X - 2, 5, 0]} c="#dceaff" i={26} portee={26} />
	</group>);
};

// ================================================================ chambre
export const ChambreSys: React.FC<{t: number; heure?: string; jour?: boolean}> = ({heure = "09:00", jour = true}) => {
	const M = useMemo(mats, []);
	const {X, Z, H} = SYS.chambre;
	const ciel = useMemo(() => matTex(texCiel(), {lumi: jour ? 1.35 : 0.3}), [jour]);
	const reveil = useMemo(() => matTex(texReveil(heure), {lumi: 1.6}), [heure]);
	const poster = useMemo(() => matTex(texPoster()), []);
	const plancher = useMemo(() => matJeu("sys-plancher", bois2("sys-plancher", "#9a7450", 8, 512, false), 3, {rug: 0.6}), []);
	const mur = useMemo(() => matUni("#c4cedc", 0.9), []);
	const lots = useMemo(() => {
		const l = new Lot(), env = new Lot();
		env.add(plancher, boite(2 * X, 0.2, 2 * Z), [0, -0.1, 0]);
		env.add(mur, boite(2 * X, H, 0.3), [0, H / 2, -Z - 0.15]); env.add(mur, boite(0.3, H, 2 * Z), [-X - 0.15, H / 2, 0]); env.add(mur, boite(0.3, H, 2 * Z), [X + 0.15, H / 2, 0]);
		env.add(mur, boite(2 * X, 0.3, 2 * Z), [0, H + 0.15, 0]);
		// lit : cadre, matelas, couette marine à bande cyan, oreiller
		const [lx] = SYS.chambre.lit;
		l.add(M.boisF, boite(3.4, 1.0, 6.4), [lx, 0.5, -1.6]); l.add(matUni("#f2f2f4", 0.8), boite(3.2, 0.5, 6.2), [lx, 1.25, -1.6]);
		l.add(matUni("#26345a", 0.85), boite(3.4, 0.35, 4.4), [lx, 1.62, -0.6]); l.add(matUni(CYAN, 0.7), boite(3.42, 0.37, 0.3), [lx, 1.62, -2.6]);
		l.add(matUni("#f6f6f8", 0.9), boite(2.2, 0.5, 1.2), [lx, 1.75, -4.1]); l.add(M.boisF, boite(3.4, 2.8, 0.3), [lx, 1.4, -4.85]);
		// table de chevet, bureau, chaise, lampe
		l.add(M.boisC, boite(1.4, 1.9, 1.4), [-1.4, 0.95, -4.1]);
		l.add(M.boisC, boite(4.2, 0.16, 2.0), [3.6, 2.4, -3.8]); for (const [a, b] of [[-1.9, -0.8], [1.9, -0.8], [-1.9, 0.8], [1.9, 0.8]]) l.add(M.boisF, boite(0.16, 2.4, 0.16), [3.6 + a, 1.2, -3.8 + b]);
		l.add(M.cadre, boite(0.16, 1.4, 0.16), [5.2, 3.2, -4.3]); l.add(matLumi("#fff0d0", 1.4), boite(0.8, 0.3, 0.5), [4.9, 3.95, -4.3]);
		// étagère de livres
		l.add(M.boisF, boite(3, 0.14, 0.8), [3.6, 4.8, -4.6]); for (let k = 0; k < 9; k++) l.add(matUni(["#c84a3a", "#3a6aa8", "#e8c860", "#4a8a5a"][k % 4], 0.6), boite(0.22, 0.8 + (k % 3) * 0.1, 0.6), [2.4 + k * 0.28, 5.3, -4.6]);
		return {obj: l.fusion(), env: env.fusion()};
	}, [M, plancher, mur, X, Z, H]);
	return (<group>
		<Maillages lot={lots.env} ombre={false} />
		<Maillages lot={lots.obj} />
		<mesh material={ciel} position={[SYS.chambre.fenetre[0], SYS.chambre.fenetre[1], -Z + 0.02]}><planeGeometry args={[3.2, 2.6]} /></mesh>
		<mesh geometry={boite(3.4, 0.16, 0.2)} material={M.cadre} position={[SYS.chambre.fenetre[0], SYS.chambre.fenetre[1], -Z + 0.1]} />
		<mesh geometry={boite(0.16, 2.8, 0.2)} material={M.cadre} position={[SYS.chambre.fenetre[0], SYS.chambre.fenetre[1], -Z + 0.1]} />
		<mesh material={poster} position={[-X + 0.02, 4.2, 1.6]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.6, 2.25]} /></mesh>
		{/* réveil numérique sur la table de chevet */}
		<group position={SYS.chambre.reveil}>
			<mesh geometry={boite(0.9, 0.42, 0.36)} material={M.noir} castShadow />
			<mesh material={reveil} position={[0, 0, 0.185]}><planeGeometry args={[0.8, 0.36]} /></mesh>
		</group>
		<Point p={[SYS.chambre.fenetre[0], 3.6, -Z + 1.5]} c={jour ? "#fff2dc" : "#6a7ad0"} i={jour ? 30 : 6} portee={18} ombre />
		<Point p={[0, H - 0.6, 1]} c="#ffe8c8" i={8} portee={14} />
	</group>);
};

// ================================================================ salle blanche des Correcteurs
export const BlancSys: React.FC<{t: number}> = () => {
	const sol = useMemo(() => new THREE.MeshStandardMaterial({color: "#f2f4f8", roughness: 0.12, metalness: 0.1}), []);
	const fond = useMemo(() => new THREE.MeshBasicMaterial({color: "#f6f8fc", side: THREE.BackSide, toneMapped: false}), []);
	return (<group>
		<mesh material={sol} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[90, 48]} /></mesh>
		<mesh material={fond} position={[0, 40, 0]}><cylinderGeometry args={[88, 88, 120, 48, 1, true]} /></mesh>
		<mesh material={fond} position={[0, 99, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[90, 48]} /></mesh>
	</group>);
};

// ================================================================ lumières
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
export const ECL_SYS = {
	/** Cour le matin : ciel bleu franc, soleil doré de l'est (ombres longues et nettes), débouchage frontal (visages lisibles). */
	cour: {amb: "jour", ciel: [[0, "#2a6ad8"], [0.55, "#78b4f6"], [0.9, "#dce8f6"], [1, "#f4ead8"]], brume: ["#d8e2ee", 140, 560], hemi: ["#a8c4ff", "#b8a080", 1.5],
		soleil: {c: "#ffe0b0", i: 3.6, dir: [26, 20, 18], ombre: 40}, face: face("#d8e2ff", 4), ombreSoleil: true, etal: {expo: 1.2, balance: "#f4f8ff"}} as P,
	/** Couloir : néons froids au plafond, jour pâle par les fenêtres, pas de soleil. */
	couloir: {amb: "salle", ciel: "#1a2030", brume: ["#9aa4b8", 40, 140], hemi: ["#e8f0ff", "#5a6478", 1.1], soleil: {i: 0}, face: face("#e0e8ff", 2.6),
		etal: {expo: 1.15, sat: 0.2, ombres: ["#2a3a6a", 0.03], lumieres: ["#e8f4ff", 0.03], balance: "#e8f0ff"}} as P,
	/** Cantine à midi : baies lumineuses à l'est, néons, ambiance claire et un peu froide. */
	cantine: {amb: "salle", ciel: "#1a2030", brume: ["#b0b8c8", 50, 160], hemi: ["#f0f4ff", "#6a6458", 1.3], soleil: {c: "#fff4e0", i: 1.4, dir: [30, 14, 4], ombre: 24}, face: face("#e8eeff", 3),
		etal: {expo: 1.18, sat: 0.22, ombres: ["#2a3a6a", 0.025], lumieres: ["#fff4e0", 0.03], balance: "#eef2ff"}} as P,
	/** Chambre au matin : lumière chaude par la fenêtre, coin bleuté. */
	chambre: {amb: "salle", ciel: "#141820", brume: ["#4a5468", 30, 110], hemi: ["#ffe8d0", "#4a4a5a", 0.9], soleil: {i: 0}, face: face("#ffe8d8", 2.2),
		etal: {expo: 1.22, sat: 0.24, ombres: ["#2a2a5a", 0.04], lumieres: ["#ffe8c8", 0.04]}} as P,
	/** Salle blanche : tout blanc, presque sans ombre, très clair ; le seul contraste vient des fentes lumineuses. */
	blanc: {amb: "jour", ciel: "#f6f8fc", brume: ["#f4f6fa", 40, 180], hemi: ["#ffffff", "#e2e6ee", 2.2], soleil: {c: "#ffffff", i: 1.2, dir: [10, 30, 20], ombre: 30},
		face: face("#ffffff", 3), etal: {expo: 1.25, sat: 0.05, contraste: 0.02, vignette: 0.1, balance: "#f4f8ff"}} as P,
};

/** Registre (même forme que `LIEUX` de Decors4, sans le toucher). */
export const LIEUX_SYS = {
	sysCour: {O: SYS.cour.O, Comp: CourSys as React.FC<{t: number}>, ecl: ECL_SYS.cour},
	sysCouloir: {O: SYS.couloir.O, Comp: CouloirSys as React.FC<{t: number}>, ecl: ECL_SYS.couloir},
	sysCantine: {O: SYS.cantine.O, Comp: CantineSys as React.FC<{t: number}>, ecl: ECL_SYS.cantine},
	sysChambre: {O: SYS.chambre.O, Comp: ChambreSys as React.FC<{t: number}>, ecl: ECL_SYS.chambre},
	sysBlanc: {O: SYS.blanc.O, Comp: BlancSys as React.FC<{t: number}>, ecl: ECL_SYS.blanc},
};
