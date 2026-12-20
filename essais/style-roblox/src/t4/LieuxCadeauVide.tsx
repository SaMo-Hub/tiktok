// Décors de « Le cadeau vide » (Anime Cube, mini-série de Noël, 18/12/2026 ; bible : episodes/serie-cadeau-vide.md).
// La NUIT DU 24 DÉCEMBRE dans une ville d'hiver. Briques génériques reprises de `LieuMontagne.tsx` (maisons d'hiver, toits enneigés,
// guirlandes, couronnes, stalactites, neige qui tombe, grand sapin, flèche du clocher) mais un autre lieu : place rectangulaire fermée
// par l'église et sa TOUR DE L'HORLOGE au nord, guirlandes en étoile qui partent de la cime du sapin vers huit réverbères, cheminées
// qui fument (et passent au noir avec `suie`), bleu nuit, fenêtres chaudes. Ni montagne de paquets, ni maison de Léo, ni mairie.
//  - `PlaceCV`   : la place (`heure` de l'horloge en heures décimales : 21, 22, 23, 23.833 = 23 h 50, 23.983, 24 = minuit ; `suie` 0…1 ;
//                  `foule` = nombre de figurants autour du sapin ; `porteLueur` 0…1 = lueur d'or sous la petite porte de l'atelier ; `neige`).
//  - `RueCV`     : rue étroite enneigée (poursuite de la partie 2), la tour de l'horloge au bout (`heure`, `suie`).
//  - `AtelierCV` : l'atelier caché sous le cadran : pièce de bois, rouages de l'horloge au plafond, dos du cadran lumineux, étagères
//                  jusqu'en haut avec ~1 500 boîtes vides aux rubans de toutes les couleurs, établi, lanterne, lettre ; `porteOuverte` 0…1,
//                  `suiePorte` 0…1 (la suie passe sous la porte), `lettre` (posée sur l'établi), `heure` (aiguilles vues de dos).
// Repères dans `CV`, lumières `ECL_CV.<lieu>`, registre `LIEUX_CV` (ajouté à `LIEUX` de Decors4 : cvPlace, cvRue, cvAtelier).
// Contrôle : composition `TestCadeauVide` → `/usr/bin/python3 outils/planche_cadeau_vide.py` → out/t4/cadeau-vide/decor-*.jpg.
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {ADDITIF, CielEtoile, Collines, Faisceau, Halo, Lot, Lune, Maillages, Point, Poussiere, Rayon, Reverbere, boite, cylindre} from "./Archi4";
import {alea, nuance, toile} from "./Tex4";
import {bois2, matJeu, matLumi, matUni, normale} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";
import {AMPOULE, AMP, COURONNE, DecoH, Fleche, GrandSapin, Guirlandes, Inst, LANTERNE, MATS, NOEUD_COUR, Neige, SAPIN_GEO, STALAC, ajouteMaisonH, matCouronne, matInst, pave} from "./LieuMontagne";
import {Paq, Paquets, papierAlea} from "./PaquetsCadeaux";
import {Sprites, Spr} from "./FXDeuxiemeVie";
import {Perso4, usePret4} from "./Perso4";
import {figurantHiver} from "./TroupeHiver";
import {BoiteRuban, Lettre} from "./ObjetsCadeauVide";
import type {Expr} from "./Visage4";

type P = Partial<Eclairage4Props>;
const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** Origines (repère monde) et repères utiles pour filmer (coordonnées LOCALES du lieu). */
export const CV = {
	place: {O: [41000, 0, 0] as V3, sapin: [0, 0, 0] as V3, hSapin: 22,
		/** tour de l'horloge (centre au sol, 10 × 10, haut du fût à 32), à droite du sapin vue de la place ; centre du cadran (face sud, rayon 3,3) */
		tour: [13, 0, -40] as V3, horloge: [13, 23, -34.75] as V3, rCadran: 3.3,
		/** grande porte de l'église (pied de la tour) et petite porte de l'atelier, sous le cadran */ portail: [13, 0, -34.9] as V3, porteAtelier: [16.8, 0, -34.9] as V3,
		/** les branches basses du sapin couvrent un disque de rayon ~9 : cadeaux de 6,5 à 9,5 (sous les branches), cérémonie à r ≈ 11,5
		 *  devant (z +), foule en arcs de 14 à 19 (derrière et sur les côtés), réverbères à 24 */ cadeaux: [6.5, 9.5] as [number, number], ceremonie: 11.5, foule: [14, 19] as [number, number]},
	rue: {O: [42000, 0, 0] as V3, demi: 3.6, z0: -50, z1: 50, tour: [0, 0, -96] as V3},
	atelier: {O: [43000, 0, 0] as V3, X: 8, Z: 9, H: 12, etabli: [0, 0, 1.2] as V3, hEtabli: 2.75, lettre: [0.7, 2.79, 1.5] as V3, lanterne: [-2.0, 2.75, 0.5] as V3,
		porte: [3.4, 0, 9] as V3, cadran: [0, 8.2, -8.85] as V3},
};

// ================================================================ l'horloge (cadran lumineux bien lisible)
const ROMAINS = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
const texCadran = (envers: boolean) => toile(`cadran-cv-${envers}`, 1024, 1024, (g) => {
	if (envers) {g.translate(1024, 0); g.scale(-1, 1);}
	const d = g.createRadialGradient(512, 512, 60, 512, 512, 512); d.addColorStop(0, "#fff8e4"); d.addColorStop(0.8, "#f6e6c0"); d.addColorStop(1, "#e8cf98");
	g.fillStyle = d; g.beginPath(); g.arc(512, 512, 510, 0, 7); g.fill();
	g.strokeStyle = "#2a1e14"; g.lineWidth = 16; g.beginPath(); g.arc(512, 512, 488, 0, 7); g.stroke();
	g.lineWidth = 5; g.beginPath(); g.arc(512, 512, 330, 0, 7); g.stroke();
	for (let i = 0; i < 60; i++) {const a = (i / 60) * Math.PI * 2, l = i % 5 ? 22 : 46; g.lineWidth = i % 5 ? 5 : 11; g.beginPath(); g.moveTo(512 + Math.sin(a) * 470, 512 - Math.cos(a) * 470); g.lineTo(512 + Math.sin(a) * (470 - l), 512 - Math.cos(a) * (470 - l)); g.stroke();}
	g.fillStyle = "#2a1e14"; g.font = '700 104px "Baskerville", Georgia, serif'; g.textAlign = "center"; g.textBaseline = "middle";
	for (let i = 0; i < 12; i++) {const a = (i / 12) * Math.PI * 2; g.save(); g.translate(512 + Math.sin(a) * 345, 512 - Math.cos(a) * 345); g.rotate(a); g.fillText(ROMAINS[i], 0, 4); g.restore();}
	// petite étoile d'or au centre
	g.fillStyle = "#c8962a"; g.beginPath(); for (let i = 0; i <= 10; i++) {const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 22 : 56; g.lineTo(512 + Math.cos(a) * r, 512 + Math.sin(a) * r);} g.fill();
});
const geoAiguille = (L: number, w: number) => {
	const s = new THREE.Shape(); s.moveTo(-w * 0.5, -L * 0.18); s.lineTo(w * 0.5, -L * 0.18); s.lineTo(w * 0.4, L * 0.78); s.lineTo(w * 1.1, L * 0.8); s.lineTo(0, L); s.lineTo(-w * 1.1, L * 0.8); s.lineTo(-w * 0.4, L * 0.78); s.closePath();
	return new THREE.ExtrudeGeometry(s, {depth: 0.06, bevelEnabled: false});
};
const AIG_H = geoAiguille(1.9, 0.2), AIG_M = geoAiguille(2.85, 0.13);
/** Cadran lumineux (centre à l'origine, face vers +z, rayon `r`) : couronne de pierre, verre éclairé de l'intérieur, chiffres romains,
 *  aiguilles de fer à l'`heure` donnée (heures décimales), halo ; `envers` = vu de l'intérieur de la tour (chiffres en miroir).
 *  `lum` = intensité de la lueur (1). */
export const Cadran: React.FC<{heure: number; r?: number; envers?: boolean; lum?: number; lumiere?: number}> = ({heure, r = 3.3, envers = false, lum = 1, lumiere = 26}) => {
	const tex = useMemo(() => texCadran(envers), [envers]);
	const h12 = ((heure % 12) + 12) % 12, mn = heure - Math.floor(heure);
	const aH = -(h12 / 12) * Math.PI * 2, aM = -mn * Math.PI * 2, sg = envers ? -1 : 1;
	return (
		<group scale={r / 3.3}>
			<mesh position={[0, 0, -0.05]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[3.85, 3.95, 0.5, 40]} /><meshStandardMaterial color="#8a8274" roughness={0.9} /></mesh>
			<mesh position={[0, 0, 0.21]}><torusGeometry args={[3.42, 0.14, 8, 48]} /><meshStandardMaterial color="#c8a050" roughness={0.35} metalness={0.6} /></mesh>
			<mesh position={[0, 0, 0.22]}><circleGeometry args={[3.3, 48]} /><meshBasicMaterial map={tex} color={new THREE.Color(1.12, 1.04, 0.86).multiplyScalar(lum)} toneMapped={false} /></mesh>
			<group position={[0, 0, 0.26]}>
				<mesh geometry={AIG_H} rotation={[0, 0, sg * aH]}><meshStandardMaterial color="#1a1410" roughness={0.5} metalness={0.4} /></mesh>
				<mesh geometry={AIG_M} position={[0, 0, 0.07]} rotation={[0, 0, sg * aM]}><meshStandardMaterial color="#1a1410" roughness={0.5} metalness={0.4} /></mesh>
				<mesh position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.16, 0.16, 0.08, 16]} /><meshStandardMaterial color="#c8a050" roughness={0.35} metalness={0.6} /></mesh>
			</group>
			<Halo p={[0, 0, 0.5]} c="#ffd890" s={11 * lum} o={0.32 * lum} />
			{lumiere > 0 && <Point p={[0, -1.2, 3.2]} c="#ffd8a0" i={lumiere * lum} portee={14} />}
		</group>
	);
};

// ================================================================ fumée des cheminées (blanche → noire avec `suie`)
/** Fumée de toutes les cheminées en un seul lot de sprites : bouffées qui montent et dérivent ; `suie` 0…1 = la fumée passe au noir,
 *  s'épaissit, et des braises s'en échappent. `tops` = sommets des cheminées (repère du lieu). */
export const FumeeCheminees: React.FC<{tops: V3[]; t: number; suie?: number; n?: number}> = ({tops, t, suie = 0, n = 12}) => {
	const R = useMemo(() => {const r = alea(55); return Array.from({length: tops.length * n * 4 + 8}, () => r());}, [tops.length, n]);
	const puffs: Spr[] = [], braises: Spr[] = [];
	const s = cl(suie), vit = 1 + 0.6 * s;
	tops.forEach((tp, ci) => {
		for (let i = 0; i < n; i++) {
			const j = (ci * n + i) * 4, L = 3.2 + R[j] * 1.2, a = (t * vit + R[j + 1] * L) % L, k = a / L;
			const sz = (1.5 + 3.2 * Math.sqrt(k)) * (1 + 0.6 * s);
			const pale = [0.6, 0.63, 0.7], noir = [0.025, 0.022, 0.026];
			const c: [number, number, number] = [pale[0] + (noir[0] - pale[0]) * s, pale[1] + (noir[1] - pale[1]) * s, pale[2] + (noir[2] - pale[2]) * s];
			puffs.push({p: [tp[0] + k * 3.0 + Math.sin(t * 0.7 + i) * 0.3, tp[1] + 0.3 + a * 1.7, tp[2] + (R[j + 2] - 0.5) * 0.6 - k * 0.8], w: sz, h: sz, rot: R[j + 3] * 6 + t * 0.2,
				c, a: (1 - k) * cl(k * 6) * (0.7 + 0.3 * s), q: 0.12 * s * (1 - k), g: R[j + 2] * 9});
		}
		if (s > 0.3) for (let b = 0; b < 3; b++) {const L = 1.4, a = (t * 1.3 + R[(ci * 3 + b) % R.length] * L) % L; braises.push({p: [tp[0] + (R[(ci + b * 7) % R.length] - 0.5) * 0.8, tp[1] + 0.3 + a * 2.4, tp[2]], w: 0.18, h: 0.08, dir: [0.3, 1, 0], c: "#ff7a2a", a: (1 - a / L) * (s - 0.3) / 0.7});}
	});
	return (<group>
		<Sprites forme="fumee" melange="alpha" items={puffs} t={t} teintes={["#fffbe0", "#ffd23a", "#ff6a1a", "#e0300c", "#a8180a"]} />
		<Sprites forme="braise" items={braises} t={t} emissif={1.6} />
	</group>);
};

// ================================================================ construction des maisons (place et rue)
type Batis = {lots: {m: THREE.Material; g: THREE.BufferGeometry}[]; D: DecoH; tops: V3[]};
type Maison = {x: number; z: number; ry: number; w: number; d?: number; et?: number; colomb?: boolean; pierre?: boolean; porte?: string; volet?: string; mur?: number; allume?: number};
/** Pose des maisons d'hiver (ajouteMaisonH) SANS leur cheminée aléatoire et leur ajoute une cheminée de briques sur le faîtage, à
 *  une position connue (sommet renvoyé dans `tops` pour la fumée). */
const batir = (l: Lot, M: Record<string, THREE.Material>, D: DecoH, maisons: Maison[], r: () => number): V3[] => {
	const tops: V3[] = [];
	for (const mm of maisons) {
		const d = mm.d ?? 10, et = mm.et ?? 2, m = {x: mm.x, z: mm.z, ry: mm.ry, w: mm.w, d, et, seed: Math.floor(r() * 99999), colomb: mm.colomb ?? r() < 0.6, pierre: mm.pierre ?? r() < 0.2,
			porte: mm.porte, volet: mm.volet, mur: mm.mur, guirlande: true, allume: mm.allume ?? 0.62, cheminee: false, couronne: r() < 0.7};
		const {H, yR} = ajouteMaisonH(l, m, M, D);
		const c = Math.cos(m.ry), s = Math.sin(m.ry), Pp = (x: number, y: number, z: number): V3 => [m.x + x * c + z * s, y, m.z - x * s + z * c];
		const xc = (r() < 0.5 ? -1 : 1) * m.w * (0.18 + r() * 0.12), hc = yR + 2.0 + r() * 1.0;
		l.add(M.cheminee, boite(1.5, hc - H + 0.6, 1.5), Pp(xc, (H + hc) / 2 - 0.3, 0), [0, m.ry, 0]);
		l.add(M.soubas, boite(1.85, 0.32, 1.85), Pp(xc, hc + 0.16, 0), [0, m.ry, 0]);
		l.add(M.neigeToit, pave(1.95, 0.32, 1.95, 0.14), Pp(xc, hc + 0.42, 0), [0, m.ry, 0]);
		l.add(M.suie, boite(1.0, 0.04, 1.0), Pp(xc, hc + 0.6, 0), [0, m.ry, 0]);
		tops.push(Pp(xc, hc + 0.6, 0));
	}
	return tops;
};
const matsCV = () => {
	const M = MATS();
	M.cheminee = matJeu("cv-cheminee", briquesJeu(), 2.2, {rug: 0.95, relief: 1.1});
	M.suie = matUni("#050404", 1);
	M.porteAtelier = matJeu("cv-porte-at", bois2("cv-porte-at", "#5a3a22", 4, 256, true), 1.2, {rug: 0.8});
	return M;
};
/** Briques rouges (cheminées) en jeu couleur + relief. */
const briquesJeu = () => {
	const S = 512, h = document.createElement("canvas"); h.width = h.height = S; const hg = h.getContext("2d")!;
	const r = alea(21);
	const couleur = toile("cv-briques", S, S, (g) => {
		g.fillStyle = "#4a3a32"; g.fillRect(0, 0, S, S); hg.fillStyle = "#303030"; hg.fillRect(0, 0, S, S);
		const HH = 42, W = 112;
		for (let y = 0, k = 0; y < S; y += HH, k++) for (let x = -(k % 2) * W / 2; x < S; x += W) {
			g.fillStyle = nuance(["#8a3a2a", "#7a3226", "#9a4630", "#6e2c22", "#8e4a34"][Math.floor(r() * 5)], 0.9 + r() * 0.2); g.fillRect(x + 4, y + 4, W - 8, HH - 8);
			hg.fillStyle = "#c0c0c0"; hg.fillRect(x + 4, y + 4, W - 8, HH - 8);
		}
	}).image as HTMLCanvasElement;
	return {couleur, relief: normale(h, 1.5)};
};

// ================================================================ la tour de l'horloge et l'église
const Tour: React.FC<{p: V3; heure: number; M: Record<string, THREE.Material>; porteLueur?: number; t: number; nef?: boolean}> = ({p, heure, M, porteLueur = 0, t, nef = true}) => {
	const lots = useMemo(() => {
		const l = new Lot(), D: DecoH = {couronnes: [], ampoules: [], stalactites: [], lanternes: []};
		// fût de la tour (10 × 10 × 32), soubassement, corniches, abat-sons du beffroi
		l.add(M.pierreC, boite(10, 32, 10), [0, 16, 0]);
		l.add(M.soubas, boite(10.6, 1.4, 10.6), [0, 0.7, 0]);
		for (const y of [12.6, 19.0, 27.2]) {l.add(M.pierreG, boite(10.5, 0.5, 10.5), [0, y, 0]); l.add(M.neigeToit, pave(10.6, 0.3, 10.6, 0.12), [0, y + 0.35, 0]);}
		for (const [dx, dz, ry] of [[5.02, 0, Math.PI / 2], [-5.02, 0, Math.PI / 2], [0, 5.02, 0], [0, -5.02, 0]] as [number, number, number][]) {
			for (const o of [-1.6, 1.6]) {
				const ox = ry ? 0 : o, oz = ry ? o : 0;
				l.add(M.vitre, boite(ry ? 0.2 : 1.8, 3.6, ry ? 1.8 : 0.2), [dx + ox, 29.6, dz + oz]);
				l.add(M.cadreB, boite(ry ? 0.26 : 1.9, 0.3, ry ? 1.9 : 0.26), [dx + ox, 29.0, dz + oz]);
				l.add(M.cadreB, boite(ry ? 0.26 : 1.9, 0.3, ry ? 1.9 : 0.26), [dx + ox, 30.2, dz + oz]);
			}
		}
		l.add(M.neigeToit, pave(10.8, 0.6, 10.8, 0.25), [0, 32.2, 0]);
		// grand portail en ogive (pierre) et ses vantaux, petite porte de l'atelier à droite
		l.add(M.pierreG, boite(5.0, 7.4, 0.5), [0, 3.7, 5.1]);
		l.add(M.porteN, boite(3.6, 6.4, 0.2), [0, 3.2, 5.3]);
		l.add(M.or, boite(0.18, 0.5, 0.12), [-0.4, 3.2, 5.45]); l.add(M.or, boite(0.18, 0.5, 0.12), [0.4, 3.2, 5.45]);
		l.add(M.pierreG, boite(2.3, 3.8, 0.4), [3.8, 1.9, 5.08]);
		l.add(M.porteAtelier, boite(1.6, 3.2, 0.16), [3.8, 1.6, 5.24]);
		l.add(M.fer, boite(0.9, 0.08, 0.06), [3.6, 2.6, 5.34]); l.add(M.fer, boite(0.9, 0.08, 0.06), [3.6, 0.7, 5.34]); l.add(M.or, boite(0.12, 0.12, 0.12), [4.35, 1.6, 5.36]);
		// nef derrière la tour (vers −z), fenêtres chaudes : la messe de minuit se prépare
		if (nef) ajouteMaisonH(l, {x: 0, z: -19, ry: Math.PI / 2, w: 28, d: 17, et: 2, seed: 2412, pierre: true, guirlande: false, cheminee: false, allume: 0.9, couronne: false}, M, D);
		return l.fusion();
	}, [M, nef]);
	const lueur = cl(porteLueur);
	return (
		<group position={p}>
			<Maillages lot={lots} />
			<Fleche p={[0, 32.4, 0]} />
			<group position={[0, 23 , 5.25]}><Cadran heure={heure} /></group>
			{/* lanternes du portail */}
			{[-3.1, 3.1].map((x) => <group key={x}><mesh position={[x, 5.6, 5.6]} material={matLumi("#ffd890", 1.5)}><boxGeometry args={[0.5, 0.75, 0.5]} /></mesh><Halo p={[x, 5.6, 5.7]} c="#ffc070" s={2.6} o={0.5} /></group>)}
			<Point p={[0, 6, 8]} c="#ffc888" i={36} portee={14} />
			{lueur > 0.01 && (<group>
				<mesh position={[3.8, 0.1, 5.34]} material={matLumi("#ffcc60", 2.6 * lueur)}><boxGeometry args={[1.7, 0.2, 0.04]} /></mesh>
				{[-1, 1].map((s) => <mesh key={s} position={[3.8 + s * 0.84, 1.6, 5.34]} material={matLumi("#ffcc60", 1.8 * lueur)}><boxGeometry args={[0.06, 3.2, 0.04]} /></mesh>)}
				<mesh position={[3.8, 3.22, 5.34]} material={matLumi("#ffcc60", 1.8 * lueur)}><boxGeometry args={[1.7, 0.06, 0.04]} /></mesh>
				<Halo p={[3.8, 0.4, 5.6]} c="#ffc060" s={3.2} o={0.5 * lueur} />
				<mesh position={[3.8, 0.02, 6.4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.8, 2.4]} /><meshBasicMaterial color="#ffc860" transparent opacity={0.4 * lueur} depthWrite={false} {...ADDITIF} toneMapped={false} /></mesh>
				<Point p={[3.8, 0.6, 6.2]} c="#ffc060" i={18 * lueur * (0.9 + 0.1 * Math.sin(t * 7))} portee={8} />
			</group>)}
		</group>
	);
};

// ================================================================ la place
/** Places de la foule autour du sapin (rangées en arc, face au sapin, laissant l'avant libre vers +z). */
export const placesFouleCV = (n: number) => {
	const out: {p: V3; l: number; g: number}[] = [], r = alea(808);
	const rangs = [14.0, 16.5, 19.0];
	let g = 0;
	for (const R of rangs) {
		const nr = Math.floor((2 * Math.PI * R * 0.78) / 2.7);
		for (let i = 0; i < nr && out.length < n; i++) {
			const a = Math.PI + (i / (nr - 1) - 0.5) * Math.PI * 1.56 + (r() - 0.5) * 0.04; // de −140° à +140° autour de l'arrière
			const x = Math.sin(a) * (R + (r() - 0.5) * 0.5), z = Math.cos(a) * (R + (r() - 0.5) * 0.5);
			out.push({p: [x, 0, z], l: (Math.atan2(-x, CV.place.ceremonie - z) * 180) / Math.PI, g: g++}); // regardent la cérémonie (devant le sapin)
		}
	}
	return out;
};
type PropsPlace = {t: number; heure?: number; suie?: number; neige?: boolean; foule?: number; porteLueur?: number; cadeaux?: boolean; sapin?: boolean; guirlandes?: boolean;
	/** partie 3 : matin de Noël (ni lune ni étoiles, réverbères éteints, soleil bas, neige qui scintille) */ matin?: boolean;
	/** partie 3 : dessine quelque chose aux sommets des cheminées (repère local de la place) */ surTops?: (tops: V3[], t: number) => React.ReactNode};
export const PlaceCV: React.FC<PropsPlace> = ({t, heure = 21, suie = 0, neige = true, foule = 0, porteLueur = 0, cadeaux = true, sapin = true, guirlandes = true, matin = false, surTops}) => {
	const M = useMemo(matsCV, []);
	const B = useMemo((): Batis & {foret: {p: V3; s: number; ry: number}[]; guirl: {pts: V3[]; c: string[]}[]} => {
		const l = new Lot(), D: DecoH = {couronnes: [], ampoules: [], stalactites: [], lanternes: []}, r = alea(2412);
		const PI = Math.PI, maisons: Maison[] = [];
		for (const z of [-25, -11, 3, 17, 31]) {maisons.push({x: -43, z, ry: PI / 2, w: 13, et: 2 + (r() < 0.5 ? 1 : 0)}); maisons.push({x: 43, z, ry: -PI / 2, w: 13, et: 2 + (r() < 0.5 ? 1 : 0)});}
		for (const x of [-29, -15.5, 15.5, 29]) maisons.push({x, z: 45, ry: PI, w: 13, et: 2 + (r() < 0.4 ? 1 : 0)});
		for (const x of [-6, -19.5, -33, 31]) maisons.push({x, z: -38, ry: 0, w: 12.5, et: 2, pierre: x === -6});
		// second rang (toits et cheminées au-dessus des premiers)
		for (const z of [-30, -14, 2, 18, 34]) {maisons.push({x: -60, z, ry: PI / 2, w: 14, et: 3}); maisons.push({x: 60, z, ry: -PI / 2, w: 14, et: 3});}
		for (const x of [-44, -28, 28, 44]) maisons.push({x, z: 62, ry: PI, w: 14, et: 3});
		const tops = batir(l, M, D, maisons, r);
		// sol de la place : dalles sous la neige tassée, anneau piétiné autour du sapin
		l.add(M.place, boite(74, 0.1, 74), [0, 0.05, 4]);
		l.add(M.rue, boite(16, 0.06, 60), [0, 0.03, 70]);
		const n = 56; for (let i = 0; i < n; i++) {const a = (i / n) * PI * 2, b = ((i + 1) / n) * PI * 2, R0 = 11.5; const x0 = Math.sin(a) * R0, z0 = Math.cos(a) * R0, x1 = Math.sin(b) * R0, z1 = Math.cos(b) * R0; l.add(M.rue, boite(5, 0.07, Math.hypot(x1 - x0, z1 - z0) + 0.2), [(x0 + x1) / 2, 0.11, (z0 + z1) / 2], [0, Math.atan2(x1 - x0, z1 - z0), 0]);}
		// guirlandes en étoile : de la cime du sapin vers les huit réverbères
		const guirl: {pts: V3[]; c: string[]}[] = [];
		const chaine = (a: V3, b: V3, sag: number) => {const pts: V3[] = [], c: string[] = []; const N = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.75); for (let i = 0; i <= N; i++) {const u = i / N; pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * Math.sin(u * PI), a[2] + (b[2] - a[2]) * u]); c.push(AMP[Math.floor(r() * AMP.length)]);} guirl.push({pts, c});};
		for (let i = 0; i < 8; i++) {const a = (i + 0.5) * PI / 4; chaine([Math.sin(a) * 1.2, 19.5, Math.cos(a) * 1.2], [Math.sin(a) * 24, 7.6, Math.cos(a) * 24], 2.4);}
		// guirlandes en travers entre les maisons de la place
		for (const z of [-26, 31]) chaine([-37, 11, z], [37, 11, z], 3.2);
		const foret: {p: V3; s: number; ry: number}[] = [];
		for (let i = 0; i < 700; i++) {const a = r() * PI * 2, d = 95 + r() * 120, x = Math.sin(a) * d, z = Math.cos(a) * d; foret.push({p: [x, 0, z], s: 4 + r() * 5, ry: r() * 6});}
		return {lots: l.fusion(), D, tops, foret, guirl};
	}, [M]);
	const paquets = useMemo((): Paq[] => {
		if (!cadeaux) return [];
		const r = alea(1224), out: Paq[] = [];
		for (let i = 0; i < 64; i++) {
			const a = r() * Math.PI * 2, d = 6.5 + r() * 3.0, w = 0.6 + r() * 0.9, h = 0.45 + r() * 0.8, dd = 0.6 + r() * 0.8, pile = r() < 0.25 ? 1 : 0;
			out.push({...papierAlea(r, 0), p: [Math.sin(a) * d, h / 2 + pile * 0.7, Math.cos(a) * d], q: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6), s: [w, h, dd]});
		}
		return out;
	}, [cadeaux]);
	const pret = usePret4(), fl = useMemo(() => placesFouleCV(foule), [foule]);
	return (<group>
		<mesh material={M.neige} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[900, 900]} /></mesh>
		<Maillages lot={B.lots} />
		<Tour p={CV.place.tour} heure={heure} M={M} porteLueur={porteLueur} t={t} />
		{sapin && <GrandSapin p={CV.place.sapin} h={CV.place.hSapin} t={t} />}
		{cadeaux && <Paquets items={paquets} />}
		{/* habillage (mêmes briques que la ville d'hiver) */}
		<Inst geo={COURONNE} mat={matCouronne()} items={useMemo(() => B.D.couronnes.map(([p, ry]) => ({p, s: 1, ry})), [B])} />
		<Inst geo={NOEUD_COUR} mat={matUni("#c8202a", 0.5)} items={useMemo(() => B.D.couronnes.map(([p, ry]) => ({p: [p[0], p[1] + 0.62, p[2]] as V3, s: 1, ry})), [B])} />
		<Inst geo={STALAC} mat={M.glace} items={useMemo(() => B.D.stalactites.map(([p, l]) => ({p, s: [1, l, 1] as V3})), [B])} ombre={false} />
		<Inst geo={LANTERNE} mat={matLumi("#ffd890", 1.4)} items={useMemo(() => B.D.lanternes.map((p) => ({p, s: 1})), [B])} ombre={false} />
		<Guirlandes g={guirlandes ? B.guirl : []} amp={guirlandes ? B.D.ampoules : []} />
		<Inst geo={SAPIN_GEO} mat={matInst("foret-nuit", () => new THREE.MeshStandardMaterial({color: "#1e3a30", roughness: 0.95}))} items={B.foret} />
		<Inst geo={SAPIN_GEO} mat={matInst("foret-neige", () => new THREE.MeshStandardMaterial({color: "#eef3f8", roughness: 0.9}))} items={useMemo(() => B.foret.map((f) => ({p: [f.p[0], f.p[1] + 0.25 * f.s, f.p[2]] as V3, s: [f.s * 0.78, f.s * 0.62, f.s * 0.78] as V3, ry: f.ry})), [B])} />
		<Collines centre={[0, 0, 0]} r0={230} r1={560} haut={60} couleurs={["#c8d4e4", "#b8c6da", "#d0dae8"]} seed={17} />
		{!matin && ([0, 1, 2, 3, 4, 5, 6, 7].map((i) => {const a = (i + 0.5) * Math.PI / 4; return [Math.sin(a) * 24, 0, Math.cos(a) * 24] as V3;})).map((q, i) => <Reverbere key={i} p={q} t={t} i={16} portee={14} />)}
		<FumeeCheminees tops={B.tops} t={t} suie={suie} />
		{!matin && <Lune p={[-180, 150, -320]} d={40} />}
		{!matin && <CielEtoile centre={[0, 0, 0]} r={520} n={220} t={t} />}
		{matin && <MatinPlace t={t} />}
		{surTops?.(B.tops, t)}
		{neige && <><Neige t={t} O={CV.place.O} /><Neige t={t} O={CV.place.O} n={5000} S={300} taille={0.7} vide={30} graine={3} /></>}
		{pret && fl.map((u) => <Perso4 key={u.g} nom={"F" + u.g} ouverts {...figurantHiver(500 + u.g)} pos={u.p} lacet={u.l} t={t + u.g * 0.37} ampl={0.3} expr={(["neutre", "sourire", "surpris", "neutre", "calme", "sourire"] as Expr[])[u.g % 6]} a={{brasD: [6, 10], brasG: [6, 10]}} />)}
	</group>);
};

/** Matin de Noël : disque de soleil bas dans un halo rose, neige fraîche qui scintille (étincelles qui s'allument tour à tour). */
const MatinPlace: React.FC<{t: number}> = ({t}) => {
	const R = useMemo(() => {const r = alea(515); return Array.from({length: 600}, () => r());}, []);
	const sol: Spr[] = [{p: [-110, 42, 80], w: 46, h: 46, c: [2.2, 1.5, 0.9], a: 0.9}, {p: [-110, 42, 80], w: 170, h: 170, c: [1.6, 1.0, 0.8], a: 0.38}];
	const etinc: Spr[] = [];
	for (let i = 0; i < 200; i++) {
		const x = (R[i] - 0.5) * 70, z = (R[i + 200] - 0.5) * 80 + 4, ph = R[i + 400] * 6.28, v = Math.max(0, Math.sin(t * (2.2 + R[i + 100] * 2.5) + ph));
		if (Math.hypot(x, z) < 11) continue;
		etinc.push({p: [x, 0.16 + R[i + 300] * 0.1, z], w: 0.2 + 0.18 * v, h: 0.2 + 0.18 * v, c: [1.8, 1.7, 1.5], a: v * v});
	}
	return <><Sprites forme="doux" melange="additif" items={sol} t={t} emissif={1.0} /><Sprites forme="etoile" items={etinc} t={t} emissif={1.3} /></>;
};

// ================================================================ la rue étroite
export const RueCV: React.FC<{t: number; heure?: number; suie?: number; neige?: boolean; guirlandes?: boolean}> = ({t, heure = 23, suie = 0, neige = true, guirlandes = true}) => {
	const M = useMemo(matsCV, []);
	const B = useMemo(() => {
		const l = new Lot(), D: DecoH = {couronnes: [], ampoules: [], stalactites: [], lanternes: []}, r = alea(2312), PI = Math.PI, maisons: Maison[] = [];
		const dm = CV.rue.demi;
		for (let z = -63; z <= 63; z += 14) {
			maisons.push({x: -dm - 4.5, z: z + (r() - 0.5), ry: PI / 2, w: 13.4, d: 9, et: 2 + (r() < 0.5 ? 1 : 0)});
			maisons.push({x: dm + 4.5, z: z + 7 + (r() - 0.5), ry: -PI / 2, w: 13.4, d: 9, et: 2 + (r() < 0.5 ? 1 : 0)});
		}
		for (const x of [-14, 0, 14]) maisons.push({x, z: 80, ry: PI, w: 13.5, et: 3});
		const tops = batir(l, M, D, maisons, r);
		l.add(M.rue, boite(dm * 2, 0.06, 170), [0, 0.03, 0]);
		// congères le long des façades
		for (const s of [-1, 1]) for (let z = -70; z < 70; z += 6 + r() * 4) l.add(M.neige, pave(1.4 + r() * 0.8, 0.5 + r() * 0.5, 3 + r() * 3, 0.24), [s * (dm - 0.4), 0.2, z]);
		const guirl: {pts: V3[]; c: string[]}[] = [];
		for (let z = -56; z <= 56; z += 14) {const pts: V3[] = [], c: string[] = []; for (let i = 0; i <= 12; i++) {const u = i / 12; pts.push([-dm + u * dm * 2, 9 - 1.3 * Math.sin(u * PI), z]); c.push(AMP[Math.floor(r() * AMP.length)]);} guirl.push({pts, c});}
		return {lots: l.fusion(), D, tops, guirl};
	}, [M]);
	return (<group>
		<mesh material={M.neige} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[600, 600]} /></mesh>
		<Maillages lot={B.lots} />
		<Tour p={CV.rue.tour} heure={heure} M={M} t={t} />
		<Inst geo={COURONNE} mat={matCouronne()} items={useMemo(() => B.D.couronnes.map(([p, ry]) => ({p, s: 1, ry})), [B])} />
		<Inst geo={NOEUD_COUR} mat={matUni("#c8202a", 0.5)} items={useMemo(() => B.D.couronnes.map(([p, ry]) => ({p: [p[0], p[1] + 0.62, p[2]] as V3, s: 1, ry})), [B])} />
		<Inst geo={STALAC} mat={M.glace} items={useMemo(() => B.D.stalactites.map(([p, l]) => ({p, s: [1, l, 1] as V3})), [B])} ombre={false} />
		<Inst geo={LANTERNE} mat={matLumi("#ffd890", 1.4)} items={useMemo(() => B.D.lanternes.map((p) => ({p, s: 1})), [B])} ombre={false} />
		<Guirlandes g={guirlandes ? B.guirl : []} amp={guirlandes ? B.D.ampoules : []} />
		{[-42, -14, 14, 42].map((z, i) => <Reverbere key={z} p={[(i % 2 ? 1 : -1) * (CV.rue.demi - 0.9), 0, z]} t={t} i={14} portee={13} />)}
		<FumeeCheminees tops={B.tops} t={t} suie={suie} />
		<Lune p={[120, 160, -300]} d={36} />
		<CielEtoile centre={[0, 0, 0]} r={480} n={180} t={t} />
		<Collines centre={[0, 0, 0]} r0={200} r1={480} haut={50} couleurs={["#c8d4e4", "#b8c6da", "#d0dae8"]} seed={19} />
		{neige && <><Neige t={t} O={CV.rue.O} /><Neige t={t} O={CV.rue.O} n={4000} S={200} taille={0.6} vide={24} graine={4} /></>}
	</group>);
};

// ================================================================ l'atelier sous le cadran
const geoRouage = (r: number, dents: number, ep = 0.22, trou = 0.35) => {
	const s = new THREE.Shape(), N = dents * 4;
	for (let i = 0; i <= N; i++) {const a = (i / N) * Math.PI * 2, k = i % 4, rr = k === 1 || k === 2 ? r : r - 0.22; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);}
	const h = new THREE.Path(); h.absarc(0, 0, trou * r, 0, Math.PI * 2, true); s.holes.push(h);
	for (let k = 0; k < 5; k++) {const a = (k / 5) * Math.PI * 2, c = 0.62 * r, w = 0.14 * r; const q = new THREE.Path(); q.absarc(Math.cos(a) * c, Math.sin(a) * c, w, 0, Math.PI * 2, true); s.holes.push(q);}
	const g = new THREE.ExtrudeGeometry(s, {depth: ep, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1}); g.translate(0, 0, -ep / 2); return g;
};
const ROUAGES: {p: V3; r: number; n: number; axe: "x" | "y" | "z"; v: number}[] = [
	{p: [0, 10.6, -6.6], r: 2.6, n: 28, axe: "z", v: 0.08}, {p: [3.55, 11.2, -6.4], r: 1.3, n: 14, axe: "z", v: -0.16}, {p: [-3.9, 9.8, -6.5], r: 1.6, n: 17, axe: "z", v: -0.13},
	{p: [-2.0, 11.4, -2.0], r: 2.2, n: 24, axe: "y", v: 0.05}, {p: [1.6, 11.6, 0.6], r: 1.4, n: 15, axe: "y", v: -0.08}, {p: [4.6, 10.9, 3.2], r: 2.0, n: 22, axe: "x", v: 0.06},
	{p: [-4.8, 11.0, 4.6], r: 1.8, n: 20, axe: "x", v: -0.07}, {p: [0.2, 11.3, 5.6], r: 1.1, n: 12, axe: "y", v: 0.12},
];
/** Étagères pleines de boîtes vides : boîtes (papier uni, teintes douces), rubans croisés de toutes les couleurs, petits nœuds. */
const Etageres: React.FC<{M: Record<string, THREE.Material>}> = ({M}) => {
	const D = useMemo(() => {
		const r = alea(4242), boxes: {p: V3; s: V3; c: string; rb: string; ry: number}[] = [];
		const lot = new Lot();
		const PAP = ["#efe6d8", "#e8dcc4", "#c8a878", "#7a1c28", "#1e3a5a", "#2a4a34", "#f2d0d8", "#5a3a5a", "#d8e4ee", "#e8c86a"];
		const RUB = ["#2fa860", "#3a7ae0", "#e8b830", "#f4f2ee", "#c8202a", "#e86aa0", "#7a3ab0", "#1aa0a0", "#f08a2a", "#c8ccd4"];
		const {X, Z, H} = CV.atelier, niv = [0.35, 1.75, 3.15, 4.55, 5.95, 7.35, 8.75, 10.15];
		const rangee = (x0: number, z0: number, x1: number, z1: number, prof: number, vers: V3, sauf?: (u: number, y: number) => boolean) => {
			const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0) - Math.PI / 2;
			for (const y of niv) {
				// planche + montants
				lot.add(M.planche, boite(L, 0.14, prof), [(x0 + x1) / 2 + vers[0] * prof / 2, y - 0.07, (z0 + z1) / 2 + vers[2] * prof / 2], [0, ry, 0]);
				let u = 0.15;
				while (u < L - 0.5) {
					const w = 0.6 + r() * 0.5, h = Math.min(w * (0.55 + r() * 0.45), 0.85), d = Math.min(prof - 0.15, w * (0.8 + r() * 0.3));
					if (u + w > L - 0.1) break;
					const k = (u + w / 2) / L;
					if (!(sauf && sauf(k, y)) && h < 1.3) {
						const px = x0 + (x1 - x0) * k + vers[0] * (prof / 2), pz = z0 + (z1 - z0) * k + vers[2] * (prof / 2);
						boxes.push({p: [px, y + h / 2, pz], s: [w, h, d], c: PAP[Math.floor(r() * PAP.length)], rb: RUB[Math.floor(r() * RUB.length)], ry: ry + (r() - 0.5) * 0.12});
						if (r() < 0.45 && y < 9.5) {const w2 = w * (0.5 + r() * 0.3), h2 = 0.25 + r() * 0.25; boxes.push({p: [px, y + h + h2 / 2, pz], s: [w2, h2, d * 0.7], c: PAP[Math.floor(r() * PAP.length)], rb: RUB[Math.floor(r() * RUB.length)], ry: ry + (r() - 0.5) * 0.4});}
					}
					u += w + 0.06 + r() * 0.12;
				}
			}
			for (let u = 0; u <= L + 0.01; u += L / Math.max(1, Math.round(L / 3.2))) lot.add(M.planche, boite(0.16, H - 0.3, prof), [x0 + (x1 - x0) * (u / L) + vers[0] * prof / 2, (H - 0.3) / 2, z0 + (z1 - z0) * (u / L) + vers[2] * prof / 2], [0, ry, 0]);
		};
		rangee(-X + 0.05, Z - 2.6, -X + 0.05, -Z + 0.1, 1.3, [1, 0, 0]);
		rangee(X - 0.05, -Z + 0.1, X - 0.05, Z - 0.6, 1.3, [-1, 0, 0]);
		// mur du fond : de part et d'autre de l'oculus du cadran (x ±4,2 laissé libre au-dessus de 5)
		rangee(-X + 1.3, -Z + 0.05, -4.3, -Z + 0.05, 1.2, [0, 0, 1]);
		rangee(4.3, -Z + 0.05, X - 1.3, -Z + 0.05, 1.2, [0, 0, 1]);
		rangee(-4.3, -Z + 0.05, 4.3, -Z + 0.05, 1.2, [0, 0, 1], (_u, y) => y > 4);
		return {boxes, lots: lot.fusion()};
	}, [M]);
	const ims = useMemo(() => {
		const n = D.boxes.length, o = new THREE.Object3D(), col = new THREE.Color();
		const mk = (g: THREE.BufferGeometry, m: THREE.Material) => {const im = new THREE.InstancedMesh(g, m, n); im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; return im;};
		const boite1 = mk(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({roughness: 0.75})), rx = mk(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({roughness: 0.35, metalness: 0.2})), rz = mk(new THREE.BoxGeometry(1, 1, 1), rx.material as THREE.Material);
		const nd = mk(new THREE.BoxGeometry(1, 1, 1), rx.material as THREE.Material);
		D.boxes.forEach((b, i) => {
			const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), b.ry), m = new THREE.Matrix4();
			const put = (im: THREE.InstancedMesh, s: V3, dy = 0, c: string) => {m.compose(new THREE.Vector3(b.p[0], b.p[1] + dy, b.p[2]), q, new THREE.Vector3(...s)); im.setMatrixAt(i, m); im.setColorAt(i, col.set(c));};
			put(boite1, b.s, 0, b.c);
			put(rx, [b.s[0] + 0.02, b.s[1] + 0.02, 0.15], 0, b.rb);
			put(rz, [0.15, b.s[1] + 0.02, b.s[2] + 0.02], 0, b.rb);
			put(nd, [0.34, 0.14, 0.2], b.s[1] / 2 + 0.07, b.rb);
		});
		void o;
		return [boite1, rx, rz, nd];
	}, [D]);
	return (<group>
		<Maillages lot={D.lots} />
		{ims.map((im, i) => <primitive key={i} object={im} />)}
	</group>);
};
/** Lanterne d'atelier (fer, verre chaud, flamme) et sa vraie lumière (ombres). */
const LanterneAtelier: React.FC<{p: V3; t: number; i?: number}> = ({p, t, i = 34}) => {
	const f = 1 + Math.sin(t * 9) * 0.04 + Math.sin(t * 23 + 1) * 0.03;
	return (<group position={p}>
		<mesh position={[0, 0.06, 0]} material={matUni("#1e1b22", 0.5, 0.7)} castShadow><boxGeometry args={[0.6, 0.12, 0.6]} /></mesh>
		{[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z], k) => <mesh key={k} position={[x * 0.27, 0.5, z * 0.27]} material={matUni("#1e1b22", 0.5, 0.7)}><boxGeometry args={[0.06, 0.8, 0.06]} /></mesh>)}
		<mesh position={[0, 0.5, 0]} material={matLumi("#ffcf80", 1.2, true)}><boxGeometry args={[0.5, 0.74, 0.5]} /></mesh>
		<mesh position={[0, 0.45, 0]} scale={[0.09, 0.2 * f, 0.09]}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color={[3, 2.2, 1]} toneMapped={false} /></mesh>
		<mesh position={[0, 0.98, 0]} material={matUni("#1e1b22", 0.5, 0.7)} castShadow><coneGeometry args={[0.42, 0.34, 4]} /></mesh>
		<mesh position={[0, 1.2, 0]} material={matUni("#1e1b22", 0.5, 0.7)} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.14, 0.03, 6, 14]} /></mesh>
		<Halo p={[0, 0.5, 0]} c="#ffc070" s={3.2} o={0.5} />
		<Point p={[0, 0.6, 0.2]} c="#ffc27a" i={i * f} portee={16} ombre />
	</group>);
};
type PropsAtelier = {t: number; porteOuverte?: number; suiePorte?: number; lettre?: boolean; heure?: number; boites?: boolean; /** partie 3 : la porte a explosé (battant retiré) */ porteArrachee?: boolean};
export const AtelierCV: React.FC<PropsAtelier> = ({t, porteOuverte = 0, suiePorte = 0, lettre = true, heure = 23.833, boites = true, porteArrachee = false}) => {
	const A = CV.atelier, {X, Z, H} = A;
	const M = useMemo(() => {
		const m = matsCV();
		m.plancher = matJeu("cv-plancher", bois2("cv-plancher", "#6a4628", 6, 512, false), 4, {rug: 0.85, relief: 1});
		m.lambris = matJeu("cv-lambris", bois2("cv-lambris", "#5a3a22", 7, 512, true), 3.5, {rug: 0.85, relief: 1});
		m.poutreA = matJeu("cv-poutre-a", bois2("cv-poutre-a", "#3e2616", 3, 512, true), 2.5, {rug: 0.9});
		m.planche = matJeu("cv-planche", bois2("cv-planche", "#7a5230", 3, 256, false), 2, {rug: 0.8});
		m.laiton = matUni("#c09038", 0.35, 0.75);
		m.etabli = matJeu("cv-etabli", bois2("cv-etabli", "#8a5a32", 5, 512, false), 2.4, {rug: 0.75, relief: 0.8});
		return m;
	}, []);
	const lots = useMemo(() => {
		const l = new Lot();
		l.add(M.plancher, boite(X * 2, 0.2, Z * 2), [0, -0.1, 0]);
		l.add(M.lambris, boite(0.3, H, Z * 2), [-X - 0.15, H / 2, 0]); l.add(M.lambris, boite(0.3, H, Z * 2), [X + 0.15, H / 2, 0]);
		// mur du fond percé de l'oculus (le dos du cadran) : quatre morceaux autour d'un carré de 7, le cadran rond pose par-dessus
		const cy = A.cadran[1];
		l.add(M.lambris, boite(X * 2, cy - 3.5, 0.3), [0, (cy - 3.5) / 2, -Z - 0.15]);
		l.add(M.lambris, boite(X * 2, H - cy - 3.5, 0.3), [0, H - (H - cy - 3.5) / 2, -Z - 0.15]);
		for (const s of [-1, 1]) l.add(M.lambris, boite(X - 3.5, 7, 0.3), [s * (3.5 + (X - 3.5) / 2), cy, -Z - 0.15]);
		// mur de devant percé de la porte (x 2,3 → 4,5, h 4,2)
		const px = A.porte[0];
		l.add(M.lambris, boite(px - 1.1 + X, H, 0.3), [(-X + px - 1.1) / 2, H / 2, Z + 0.15]);
		l.add(M.lambris, boite(X - px - 1.1, H, 0.3), [(X + px + 1.1) / 2, H / 2, Z + 0.15]);
		l.add(M.lambris, boite(2.2, H - 4.2, 0.3), [px, 4.2 + (H - 4.2) / 2, Z + 0.15]);
		l.add(M.poutreA, boite(2.6, 0.3, 0.4), [px, 4.35, Z + 0.1]); for (const s of [-1, 1]) l.add(M.poutreA, boite(0.25, 4.2, 0.4), [px + s * 1.22, 2.1, Z + 0.1]);
		// plafond et poutres
		l.add(M.lambris, boite(X * 2, 0.3, Z * 2), [0, H + 0.15, 0]);
		for (const z of [-6, -2, 2, 6]) l.add(M.poutreA, boite(X * 2, 0.6, 0.5), [0, H - 0.3, z]);
		for (const x of [-X + 0.3, X - 0.3]) for (const z of [-Z + 0.3, Z - 0.3]) l.add(M.poutreA, boite(0.5, H, 0.5), [x, H / 2, z]);
		// axes des rouages
		l.add(M.laiton, cylindre(0.12, 0.12, 6.0, 10), [0, 10.6, -6.6 + 3.0], [Math.PI / 2, 0, 0]);
		l.add(M.laiton, cylindre(0.12, 0.12, 2.6, 10), [0, cy, -Z + 1.2], [Math.PI / 2, 0, 0]);
		l.add(M.laiton, cylindre(0.1, 0.1, X * 2, 10), [0, 10.9, 3.2], [0, 0, Math.PI / 2]);
		// établi : plateau épais, pieds, tiroir, étau
		const [ex, , ez] = A.etabli, he = A.hEtabli;
		l.add(M.etabli, boite(4.8, 0.3, 2.2), [ex, he - 0.15, ez]);
		for (const sx of [-2.1, 2.1]) for (const sz of [-0.85, 0.85]) l.add(M.poutreA, boite(0.3, he - 0.3, 0.3), [ex + sx, (he - 0.3) / 2, ez + sz]);
		l.add(M.poutreA, boite(4.4, 0.2, 0.2), [ex, 0.6, ez - 0.85]); l.add(M.poutreA, boite(4.4, 0.2, 0.2), [ex, 0.6, ez + 0.85]);
		l.add(M.planche, boite(1.6, 0.5, 0.1), [ex + 1.2, he - 0.55, ez + 1.12]); l.add(M.laiton, boite(0.3, 0.08, 0.08), [ex + 1.2, he - 0.55, ez + 1.2]);
		// bobines de ruban, pot de colle, ciseaux (simples)
		for (const [dx, c] of [[-0.5, "#2fa860"], [-0.15, "#3a7ae0"], [0.2, "#e8b830"]] as [number, string][]) {l.add(matUni(c, 0.35, 0.2), cylindre(0.22, 0.22, 0.26, 14), [ex - 1.9 + dx * 1.4, he + 0.13, ez - 0.55], [Math.PI / 2, 0, 0]); l.add(M.planche, cylindre(0.08, 0.08, 0.3, 8), [ex - 1.9 + dx * 1.4, he + 0.13, ez - 0.55], [Math.PI / 2, 0, 0]);}
		l.add(matUni("#2a2a34", 0.3, 0.3), cylindre(0.16, 0.18, 0.32, 12), [ex + 1.9, he + 0.16, ez - 0.5]);
		l.add(matUni("#f4f2ee", 0.4), cylindre(0.22, 0.22, 0.26, 14), [ex + 1.5, he + 0.13, ez - 0.55], [Math.PI / 2, 0, 0]);
		// dehors derrière la porte : palier sombre
		l.add(M.pierreG, boite(4, 0.2, 4), [px, -0.1, Z + 2.2]); l.add(M.pierreG, boite(4, 6, 0.3), [px, 3, Z + 4.2]);
		return l.fusion();
	}, [M]);
	const ouv = rad(100) * cl(porteOuverte);
	const R = useMemo(() => {const r = alea(808); return Array.from({length: 160}, () => r());}, []);
	const suie: Spr[] = [];
	const ks = cl(suiePorte);
	if (ks > 0.01) for (let i = 0; i < 30; i++) {
		const L = 3 + R[i] * 1.5, a = (t * 0.8 + R[i + 30] * L) % L, k = a / L, av = k * (1.5 + 4.5 * ks);
		const sz = 0.4 + 0.9 * Math.sqrt(k);
		suie.push({p: [A.porte[0] + (R[i + 60] - 0.5) * 2.0 * (1 + k), 0.12 + R[i + 90] * 0.25 + k * 0.3, Z - 0.1 - av], w: sz, h: sz * 0.7, rot: i + t * 0.3, c: [0.03, 0.028, 0.03], a: (1 - k) * cl(k * 5) * ks, q: 0, g: i * 0.3});
	}
	return (<group>
		<Maillages lot={lots} />
		{boites && <Etageres M={M} />}
		{/* rouages de l'horloge au plafond */}
		{ROUAGES.map((g, i) => {const geo = geoRouage(g.r, g.n), a = t * g.v * 2; return (
			<group key={i} position={g.p} rotation={g.axe === "y" ? [Math.PI / 2, 0, a] : g.axe === "x" ? [0, Math.PI / 2, a] : [0, 0, a]}>
				<mesh geometry={geo} material={M.laiton} castShadow receiveShadow />
			</group>);})}
		{/* dos du cadran lumineux : la lumière de la place entre par l'oculus */}
		<group position={A.cadran} rotation={[0, 0, 0]}><Cadran heure={heure} envers r={3.2} lum={0.95} lumiere={0} /></group>
		<Faisceau de={[0, A.cadran[1] + 0.5, -Z + 0.5]} vers={[0.5, 0, 2.5]} c="#ffd8a0" i={60} angle={26} portee={30} ombre />
		<Rayon de={[0, A.cadran[1], -Z + 0.6]} vers={[0.6, 0.2, 3.2]} c="#ffcf90" r0={2.6} r1={4.2} o={0.12} />
		<LanterneAtelier p={A.lanterne} t={t} />
		{/* la lettre sur l'établi, une boîte vide ouverte à côté */}
		{lettre && <Lettre p={A.lettre} aPlat ry={-12} s={0.9} />}
		<BoiteRuban p={[A.etabli[0] + 1.75, A.hEtabli, A.etabli[2] + 0.1]} ry={-18} s={0.5} ouvert={1} ruban="or" t={t} />
		{/* boîtes vides ouvertes au sol */}
		{([[-5.6, 0, 3.6, 30, "vert"], [-5.1, 0, 5.4, -20, "bleu"], [5.4, 0, -2.5, 60, "blanc"], [5.8, 0, -4.4, 10, "or"]] as [number, number, number, number, "vert" | "bleu" | "or" | "blanc"][]).map(([x, y, z, ry, rb], i) => <BoiteRuban key={i} p={[x, y, z]} ry={ry} s={0.6} ouvert={i % 2 ? 1 : 0.6} ruban={rb} t={t} />)}
		{/* porte (charnière côté gauche, s'ouvre vers l'intérieur) */}
		{!porteArrachee && <group position={[A.porte[0] - 1.1, 0, Z]} rotation={[0, -ouv, 0]}>
			<mesh material={M.porteAtelier} position={[1.1, 2.1, -0.08]} castShadow receiveShadow><boxGeometry args={[2.2, 4.2, 0.16]} /></mesh>
			<mesh material={M.fer} position={[1.1, 3.3, -0.18]}><boxGeometry args={[2.0, 0.1, 0.04]} /></mesh>
			<mesh material={M.fer} position={[1.1, 0.9, -0.18]}><boxGeometry args={[2.0, 0.1, 0.04]} /></mesh>
			<mesh material={M.or} position={[1.9, 2.1, -0.2]}><sphereGeometry args={[0.1, 8, 6]} /></mesh>
		</group>}
		<Sprites forme="fumee" melange="alpha" items={suie} t={t} />
		<Poussiere centre={[0, 5.5, -1]} etendue={[14, 10, 15]} n={260} t={t} taille={0.07} o={0.55} />
		<Point p={[0, 8, 0]} c="#ffcf9a" i={18} portee={20} />
		<Point p={[-5, 5, 6]} c="#ffb070" i={8} portee={12} />
	</group>);
};

// ================================================================ lumières et registre
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
export const ECL_CV = {
	/** place la nuit du 24 : bleu nuit, lune froide, fenêtres et guirlandes chaudes, visages débouchés doucement */
	place: {amb: "nuit", ciel: [[0, "#050a24"], [0.55, "#122048"], [1, "#2a3a6c"]], brume: ["#18224a", 70, 460], hemi: ["#7080d0", "#28304e", 0.85],
		soleil: {c: "#b8c8ff", i: 1.5, dir: [-30, 40, 50], ombre: 40}, face: face("#e0d4ff", 1.8), etal: {expo: 1.2, sat: 0.14}} as P,
	/** gros plans dehors : même nuit, zone d'ombre serrée, débouchage un peu plus chaud (lumières de Noël) */
	placeProche: {amb: "nuit", ciel: [[0, "#050a24"], [0.55, "#122048"], [1, "#2a3a6c"]], brume: ["#18224a", 50, 360], hemi: ["#7080d0", "#28304e", 0.85],
		soleil: {c: "#b8c8ff", i: 1.5, dir: [-30, 40, 50], ombre: 16}, face: face("#ffe2cc", 2.0), etal: {expo: 1.2, sat: 0.16}} as P,
	/** matin de Noël (partie 3) : ciel rose et bleu pâle, soleil bas et doux, neige claire, ombres bleutées, bien plus clair que la nuit */
	matin: {amb: "jour", ciel: [[0, "#7ea8e8"], [0.45, "#bcc8f0"], [0.75, "#f6b8c4"], [1, "#ffd0a8"]], brume: ["#f2d6d0", 90, 480], hemi: ["#d4e0ff", "#f0d4c8", 1.5],
		soleil: {c: "#ffd2a0", i: 3.1, dir: [-44, 17, 32], ombre: 40}, face: face("#fff0e4", 1.5), etal: {expo: 1.24, sat: 0.2, ombres: ["#6a78c0", 0.03], lumieres: ["#ffe2c4", 0.04], pastel: 0.2, vignette: 0.2}} as P,
	/** minuit : la ville entière s'allume en or (partie 3) */
	minuit: {amb: "nuit", ciel: [[0, "#0a0a24"], [0.55, "#2a2448"], [1, "#6a4a4a"]], brume: ["#3a2a2a", 70, 460], hemi: ["#d8b080", "#3a2a24", 1.1],
		soleil: {c: "#ffd8a0", i: 1.6, dir: [-30, 40, 50], ombre: 40}, face: face("#ffe0b0", 2.2), etal: {expo: 1.25, sat: 0.2, lumieres: ["#ffd890", 0.06]}} as P,
	rue: {amb: "nuit", ciel: [[0, "#050a24"], [0.55, "#122048"], [1, "#2a3a6c"]], brume: ["#18224a", 40, 260], hemi: ["#7080d0", "#28304e", 0.8],
		soleil: {c: "#b8c8ff", i: 1.3, dir: [20, 50, 30], ombre: 30}, face: face("#e0d4ff", 1.9), etal: {expo: 1.22, sat: 0.14}} as P,
	/** atelier : or chaud (lanterne, dos du cadran), poussière, ombres brunes claires */
	atelier: {amb: "salle", ciel: "#140c06", brume: ["#3a2412", 22, 80], hemi: ["#ffd8a8", "#4a2a14", 0.7], soleil: {c: "#ffd090", i: 0.8, dir: [0, 8, -10], ombre: 14},
		face: face("#ffe8d0", 1.8), etal: {expo: 1.18, sat: 0.24, balance: "#fff2e2", ombres: ["#4a2a1a", 0.03], lumieres: ["#ffd890", 0.05]}} as P,
};
const PlaceLieu: React.FC<{t: number}> = (p) => <PlaceCV {...p} />;
const RueLieu: React.FC<{t: number}> = (p) => <RueCV {...p} />;
const AtelierLieu: React.FC<{t: number}> = (p) => <AtelierCV {...p} />;
/** Registre (ajouté à `LIEUX` de Decors4). Les props propres (heure, suie, foule, porteOuverte…) passent par `props` du plan. */
export const LIEUX_CV = {
	cvPlace: {O: CV.place.O, Comp: PlaceLieu, ecl: ECL_CV.place},
	cvRue: {O: CV.rue.O, Comp: RueLieu, ecl: ECL_CV.rue},
	cvAtelier: {O: CV.atelier.O, Comp: AtelierLieu, ecl: ECL_CV.atelier},
};
void AMPOULE;
